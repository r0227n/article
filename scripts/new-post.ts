import { execFile as execFileCb } from 'node:child_process';
import { access, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { createInterface } from 'node:readline/promises';
import { parseArgs, promisify } from 'node:util';
import sharp from 'sharp';

const execFile = promisify(execFileCb);

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function getTodayJst(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date());
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

async function fileExists(targetPath: string): Promise<boolean> {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function generatePlaceholderThumbnail(params: {
  outputPath: string;
  title: string;
  date: string;
  tags: string[];
}): Promise<void> {
  const eyebrow = `${params.date} / ${params.tags
    .slice(0, 2)
    .map((t) => `#${t.toUpperCase()}`)
    .join(' ')}`;
  const displayTitle = params.title.length > 26 ? `${params.title.slice(0, 26)}…` : params.title;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
    <rect width="1200" height="675" fill="#F9F7F3"/>
    <rect x="44" y="44" width="1112" height="587" rx="10" fill="none" stroke="#D8D2C7" stroke-width="1.5"/>
    <circle cx="980" cy="337" r="150" fill="none" stroke="#E5E1DA" stroke-width="1.5"/>
    <circle cx="980" cy="337" r="95" fill="none" stroke="#9A6B32" stroke-width="1.5" opacity="0.55"/>
    <rect x="104" y="218" width="44" height="3" fill="#9A6B32"/>
    <text x="104" y="198" fill="#9A6B32" font-family="Helvetica, Arial, sans-serif" font-size="16" font-weight="700" letter-spacing="2.5">${escapeXml(eyebrow)}</text>
    <text x="104" y="315" fill="#1E1D1B" font-family="Georgia, 'Noto Serif JP', serif" font-size="44" font-weight="700">${escapeXml(displayTitle)}</text>
    <text x="104" y="575" fill="#78746E" font-family="Courier, monospace" font-size="16" letter-spacing="1">KAZUYA BLOG — r0227n.github.io/article</text>
  </svg>`;

  await sharp(Buffer.from(svg)).jpeg({ quality: 90 }).toFile(params.outputPath);
}

async function main(): Promise<void> {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2),
    options: {
      title: { type: 'string', short: 't' },
      tags: { type: 'string' },
      summary: { type: 'string', short: 's' },
      date: { type: 'string', short: 'd' },
      thumbnail: { type: 'string' },
      publish: { type: 'boolean', default: false },
      featured: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
    allowPositionals: true,
  });

  if (values.help) {
    console.log(
      [
        'Usage: mise run post:new [slug] [options]',
        '',
        'Options:',
        '  -t, --title <title>      記事タイトル',
        '      --tags <tags>        カンマ区切りのタグ (例: "Tech,Astro")',
        '  -s, --summary <summary>  一覧・OGP用の概要文',
        '  -d, --date <YYYY-MM-DD>  公開日 (デフォルト: 今日)',
        '      --thumbnail <path>   元画像のパス (1200x675 16:9 JPEGへ自動変換)',
        '      --publish            公開状態 (draft: false) で作成',
        '      --featured           トップの FEATURED 枠に設定',
      ].join('\n')
    );
    return;
  }

  // mise usage 環境変数または CLI 引数から取得
  let slug = (process.env.usage_slug || positionals[0] || '').trim();
  let title = (process.env.usage_title || values.title || '').trim();
  let rawTags = (process.env.usage_tags || values.tags || '').trim();
  let summary = (process.env.usage_summary || values.summary || '').trim();
  const date = (process.env.usage_date || values.date || getTodayJst()).trim();
  const sourceThumbnail = (process.env.usage_thumbnail || values.thumbnail || '').trim();
  const isPublished = process.env.usage_publish === 'true' || Boolean(values.publish);
  const isFeatured = process.env.usage_featured === 'true' || Boolean(values.featured);

  // スラッグ未指定かつ対話端末の場合は対話プロンプトを起動
  if (!slug && process.stdin.isTTY) {
    const rl = createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    try {
      slug = (await rl.question('記事スラッグ (例: my-new-post): ')).trim();
      if (!title) {
        title = (await rl.question('記事タイトル: ')).trim();
      }
      if (!rawTags) {
        rawTags = (await rl.question('タグ (カンマ区切り, デフォルト: Notes): ')).trim();
      }
      if (!summary) {
        summary = (await rl.question('概要 (OGP description): ')).trim();
      }
    } finally {
      rl.close();
    }
  }

  if (!slug) {
    console.error(
      'エラー: 記事スラッグを指定してください。\n例: mise run post:new my-new-post --title "記事タイトル" --tags "Tech,Astro"'
    );
    process.exitCode = 1;
    return;
  }

  if (!SLUG_PATTERN.test(slug)) {
    console.error(
      `エラー: スラッグ "${slug}" が不正です。半角英小文字・数字・ハイフンのみ使用できます（例: my-first-post）。`
    );
    process.exitCode = 1;
    return;
  }

  if (!DATE_PATTERN.test(date)) {
    console.error(`エラー: 日付 "${date}" は YYYY-MM-DD 形式で指定してください。`);
    process.exitCode = 1;
    return;
  }

  const resolvedTitle =
    title ||
    slug
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

  const tags = rawTags
    .split(',')
    .map((tag) => tag.trim().replace(/^#/, ''))
    .filter(Boolean);
  const resolvedTags = tags.length > 0 ? tags : ['Notes'];
  const resolvedSummary = summary || `${resolvedTitle}についてのメモ・解説記事です。`;

  const baseName = `${date}-${slug}`;
  const postsDir = path.resolve(process.cwd(), 'src/content/posts');
  const assetsDir = path.resolve(process.cwd(), 'src/assets/posts');
  const markdownPath = path.join(postsDir, `${baseName}.md`);
  const thumbnailPath = path.join(assetsDir, `${baseName}.jpg`);

  if (await fileExists(markdownPath)) {
    console.error(`エラー: 記事ファイルが既に存在します: ${markdownPath}`);
    process.exitCode = 1;
    return;
  }

  await mkdir(postsDir, { recursive: true });
  await mkdir(assetsDir, { recursive: true });

  if (sourceThumbnail) {
    const resolvedSource = path.resolve(process.cwd(), sourceThumbnail);
    if (!(await fileExists(resolvedSource))) {
      console.error(`エラー: 指定されたサムネイル画像が見つかりません: ${resolvedSource}`);
      process.exitCode = 1;
      return;
    }
    await sharp(resolvedSource)
      .resize(1200, 675, { fit: 'cover', position: 'centre' })
      .jpeg({ quality: 90 })
      .toFile(thumbnailPath);
  } else {
    await generatePlaceholderThumbnail({
      outputPath: thumbnailPath,
      title: resolvedTitle,
      date,
      tags: resolvedTags,
    });
  }

  const tagsYaml = `[${resolvedTags.map((t) => JSON.stringify(t)).join(', ')}]`;
  const markdownContent = [
    '---',
    `title: ${JSON.stringify(resolvedTitle)}`,
    `date: ${JSON.stringify(date)}`,
    `summary: ${JSON.stringify(resolvedSummary)}`,
    `thumbnail: ${JSON.stringify(`../../assets/posts/${baseName}.jpg`)}`,
    `tags: ${tagsYaml}`,
    `featured: ${isFeatured}`,
    `draft: ${!isPublished}`,
    '---',
    '',
    '## はじめに',
    '',
    'ここに本文をMarkdownで記述します。',
    '',
  ].join('\n');

  await writeFile(markdownPath, markdownContent, 'utf8');
  await execFile('bunx', ['oxfmt', '--write', markdownPath]);

  console.log(`✓ 記事を作成しました: src/content/posts/${baseName}.md`);
  console.log(`✓ 16:9 サムネイルを生成しました: src/assets/posts/${baseName}.jpg`);
  console.log(
    `  状態: ${isPublished ? '公開 (draft: false)' : '下書き (draft: true — 公開時は false に変更してください)'}`
  );
}

await main();
