# Personal Blog (`@minimalist_editorial`)

Markdown で記事を管理し、GitHub Pages（`https://r0227n.github.io/article/`）で公開するミニマルな個人ブログです。

## 技術スタック

- **Astro** — 静的サイト生成（SSG）& Content Layer API（Zod による `thumbnail` 必須・画像実在検証）
- **Tailwind CSS v4** — `@minimalist_editorial` デザインシステム
- **Astro Assets (`sharp`)** — 一覧用 WebP 最適化 & X (Twitter) OGP 用 `1200x675` JPEG 自動出力
- **静的 JSON 検索 (`/article/search.json`)** — タグ × キーワード（本文全文含む）のリアルタイム複合フィルタリング
- **Bun + mise** — 高速パッケージ管理・スクリプト実行・記事作成タスク管理
- **oxfmt / oxlint / markdownlint-cli2** — Markdown およびコードの統一フォーマットと警告ゼロの厳格な Lint
- **Lefthook** — `git commit` 前の `pre-commit` フックによるフォーマッター・Linter 並列チェック
- **GitHub Actions** — 自動フォーマットコミット + 品質担保 CI（`quality.yml`）と連携した GitHub Pages 自動デプロイ（`deploy.yml`）

## ローカル開発・タスク実行 (`mise` / `bun`)

```bash
# 依存パッケージのインストール（ローカル環境では lefthook Git フックも自動有効化）
bun install
mise run hooks:install  # 手動で Git フックを再設定する場合

# 開発サーバー起動 (http://localhost:4321/article/)
mise run dev        # または bun run dev

# フォーマット自動整形 (oxfmt)
mise run fmt        # または bun run fmt

# Lint 実行 (oxlint / markdownlint / astro check — 警告でも失敗)
mise run lint       # または bun run lint

# CI 相当の一括チェック (フォーマット検査 + Lint + 本番ビルド)
mise run ci
```

## 新しい記事の作成 (`mise` タスク)

`mise run post:new`（エイリアス: `mise run new`）で、Frontmatter 付きの Markdown ファイルと `1200x675`（16:9）のサムネイル画像を同時生成できます。

```bash
# スラッグとオプションを指定して作成（デフォルトは draft: true の下書き状態）
mise run post:new my-new-post --title "記事タイトル" --tags "Tech,Astro" --summary "一覧とOGPに表示される概要文"

# 手元の画像を 1200x675 (16:9) に自動トリミング・変換してサムネイルにする場合
mise run post:new my-new-post --title "記事タイトル" --thumbnail ./photo.png

# 引数なしで実行すると対話プロンプトで入力できます
mise run new
```

- 作成先記事: `src/content/posts/YYYY-MM-DD-<slug>.md`
- 作成先画像: `src/assets/posts/YYYY-MM-DD-<slug>.jpg`
- `draft: true` の間は `mise run dev` でのみプレビュー表示され、本番ビルドからは除外されます。公開する際は `draft: false` に変更してください。

## 品質担保 CI とデプロイの仕組み

1. **Quality CI (`.github/workflows/quality.yml`)**
   - PR 作成・更新時および `main` ブランチへの push 時に実行されます。
   - **Workflow Dependency Lockfile 検証**: `.github/workflows/actions.lock`（`gh actions-lock --verify --fail-on-warning`）により、推移的依存を含むすべての外部 Action のコミット SHA・リポジトリ ID を検証します（更新時は `mise run actions:lock`）。
   - **`oxfmt` 自動コミット**: フォーマット差分がある場合、CI が自動で整形してブランチへコミット＆push します。
   - **警告ゼロ Lint**: `oxlint --deny-warnings`、`markdownlint-cli2`、`astro check --minimumFailingSeverity warning` を実行し、エラーだけでなく**警告が 1 件でもあれば CI を失敗**させます。
2. **Deploy to GitHub Pages (`.github/workflows/deploy.yml`)**
   - `main` ブランチへの `push`（マージ含む）で `Quality CI` が成功した時のみ自動起動し（PR では起動しません）、ビルドして `https://r0227n.github.io/article/` へデプロイします。

## サイト情報（ブログ名・SNSリンク）の変更

`src/config/site.ts` を編集してください。

## GitHub Pages 初期設定（初回のみ）

1. GitHub リポジトリの **Settings → Pages** を開きます。
2. **Build and deployment → Source** を **GitHub Actions** に変更します。
3. **Settings → Actions → General → Workflow permissions** が **Read and write permissions** になっていることを確認します（CI による自動フォーマットコミット用）。
