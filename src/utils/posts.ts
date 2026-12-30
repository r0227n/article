import { getCollection, type CollectionEntry } from 'astro:content';

export type PostEntry = CollectionEntry<'posts'>;

/**
 * ファイル名 `YYYY-MM-DD-slug.md` から日付プレフィックスを除いたスラッグを返す
 */
export function getPostSlug(post: PostEntry): string {
  if (post.data.slug) {
    return post.data.slug;
  }
  return post.id.replace(/\.md$/i, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
}

/**
 * 公開対象の記事を日付降順で取得する（本番ビルド時は draft: true を除外）
 */
export async function getPublishedPosts(): Promise<PostEntry[]> {
  const posts = await getCollection('posts', ({ data }) => {
    return import.meta.env.PROD ? !data.draft : true;
  });

  return posts.toSorted((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/**
 * 全記事からユニークなタグ一覧を出現順（または記事数順）に抽出する
 */
export function extractAllTags(posts: PostEntry[]): string[] {
  const tagSet = new Set<string>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      tagSet.add(tag);
    }
  }
  return Array.from(tagSet);
}

/**
 * エディトリアル表記の日付フォーマット（例: Dec 25, 2026）
 */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'Asia/Tokyo',
  }).format(date);
}

/**
 * Markdown 本文からプレーンテキストを抽出する（検索インデックス・読了時間計算用）
 */
export function stripMarkdown(markdown = ''): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[.*?\]\(.*?\)/g, ' ')
    .replace(/\[([^\]]+)\]\(.*?\)/g, '$1')
    .replace(/^[>#*-]+\s+/gm, '')
    .replace(/[#*_~|>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 本文の文字数から読了時間の目安を自動算出する（日本語約500字/分ベース）
 */
export function estimateReadTime(markdown = ''): string {
  const plain = stripMarkdown(markdown);
  const charCount = plain.length;
  const minutes = Math.max(1, Math.round(charCount / 500));
  return `${minutes} min read`;
}
