---
title: '継続する執筆ワークフロー：MarkdownエディタとGit運用のコツ'
date: '2026-12-18'
summary: '下書きフラグの活用から、日々のメモを記事へと昇華させるフォルダ構成、公開後のX投稿までのシンプルな運用ルールをまとめました。'
thumbnail: '../../assets/posts/2026-12-18-writing-workflow.jpg'
tags: ['Writing', 'Life', 'Markdown']
featured: false
draft: false
---

## ネタ帳から記事公開までの3ステップ

普段の思いつきは `draft: true` を付けたMarkdownとして気軽にコミットしておきます。ローカル開発サーバー（`bun run dev`）ではプレビューでき、本番ビルドでは自動的に除外されます。

- **Step 1**: タイトルと見出し（H2）だけを箇条書きにする
- **Step 2**: 16:9のサムネイル画像を用意し、記事のトーンを決める
- **Step 3**: `draft: false` に変更して `main` ブランチへpush＆Xへポスト
