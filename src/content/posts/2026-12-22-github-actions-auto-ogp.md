---
title: 'GitHub ActionsでOGP画像を自動検証・最適化する仕組み'
date: '2026-12-22'
summary: '記事のpush時にサムネイル画像の有無やファイル実在チェック・画像最適化を自動実行し、Xのタイムラインで確実に綺麗にカード表示させるワークフロー。'
thumbnail: '../../assets/posts/2026-12-22-github-actions-ogp.jpg'
tags: ['Astro', 'GitHubPages', 'Tech']
featured: false
draft: false
---

## サムネイル必須ルールをCIで守る

AstroのContent Collectionsと `image()` スキーマを使えば、Frontmatterに `thumbnail` が指定されていない場合や画像パスがリンク切れしている場合にビルドエラーを出し、うっかり画像なしで公開してしまうミスを未然に防げます。

```typescript
schema: ({ image }) =>
  z.object({
    title: z.string().min(1),
    thumbnail: image(),
    tags: z.array(z.string().min(1)).min(1),
  });
```

さらにビルド時に一覧表示用のWebP変換と、Xクローラー向けの `1200x675` JPEG生成を自動で行うため、GitHub Pagesからの配信速度とOGP表示の確実性を両立できます。
