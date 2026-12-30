# 個人ブログサイト 仕様書 (SPEC.md)

## 1. プロジェクト概要

GitHub Pages（`https://r0227n.github.io/article/`）上でホスティングし、Markdownファイルで記事を管理する個人ブログサイト。
余白とタイポグラフィを活かした「Minimalist Editorial（ミニマル・エディトリアル）」スタイルを採用し、執筆した記事をX（旧Twitter）へスムーズに共有・拡散できる導線とOGP最適化を標準搭載する。

---

## 2. デザインシステム (`@minimalist_editorial`)

### 2.1 カラーパレット

| 役割               | カラー名           | HEXコード | Tailwind トークン   | 用途                                    |
| :----------------- | :----------------- | :-------- | :------------------ | :-------------------------------------- |
| 背景色 (Main)      | Warm Off-White     | `#F9F7F3` | `bg-paper`          | ページ全体の背景                        |
| 背景色 (Surface)   | Pure White         | `#FFFFFF` | `bg-white`          | 検索バー、タグピル、ボタン背景          |
| メイン文字色       | Charcoal Ink       | `#1E1D1B` | `text-ink`          | 見出し、本文、アクティブ要素            |
| サブ文字色         | Muted Stone Gray   | `#78746E` | `text-stone`        | 日付、読了時間、抜粋、プレースホルダー  |
| アクセント色       | Warm Amber / Ochre | `#9A6B32` | `text-amber-accent` | `FEATURED` ラベル、リンクホバー、引用線 |
| ボーダー・区切り線 | Soft Sand Border   | `#E5E1DA` | `border-sand`       | 1pxのヘアライン区切り線、入力欄の枠線   |

### 2.2 タイポグラフィ

- **見出し (Headings)**: `'Noto Serif JP', serif` (Weight: 700)
- **本文・UI要素 (Body & UI)**: `'Noto Sans JP', sans-serif` (Weight: 400 / 500 / 700)
- **コードブロック**: `'JetBrains Mono', monospace`

---

## 3. 技術スタック

- **ランタイム / タスク管理**: Bun (`bun.lock`) + mise (`mise.toml` による `post:new` 記事スキャフォールド等)
- **SSGフレームワーク**: Astro (Content Layer API + Zod `image()` スキーマ検証)
- **フォーマッター / Linter**: `oxfmt`（Markdown・Astro・TS・JSON・YAML 一括整形）+ `oxlint --deny-warnings` + `markdownlint-cli2`
- **スタイリング**: Tailwind CSS v4 (`@tailwindcss/vite`) + カスタムエディトリアル `.markdown-body`
- **画像最適化**: Astro Assets (`sharp`) による一覧用 WebP 生成および OGP用 `1200x675` JPEG 自動出力
- **検索・タグ絞り込み**: ビルド時生成の静的JSONインデックス (`/article/search.json`) によるリアルタイム複合フィルタリング + タグ別静的ページ (`/article/tags/[tag]/`)
- **配信・フィード**: `@astrojs/sitemap` / `@astrojs/rss`
- **CI/CD**: GitHub Actions (`quality.yml` による `oxfmt` 自動コミット＆警告失敗 Lint → 成功時のみ `deploy.yml` で GitHub Pages デプロイ)

---

## 4. 記事の追加方法

1. `src/assets/posts/` に `16:9`（推奨 `1200x675px`）のサムネイル画像を配置する。
2. `src/content/posts/YYYY-MM-DD-slug.md` を作成し、以下の Frontmatter を記述する。

```yaml
---
title: '記事タイトル'
date: '2026-12-27'
summary: '一覧およびOGPに表示される1〜2文の概要'
thumbnail: '../../assets/posts/2026-12-27-my-post.jpg'
tags: ['Tech', 'Astro']
featured: false
draft: false
---
## 見出し

本文をMarkdownで記述します。
```
