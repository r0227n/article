---
title: 'Markdownで構築する、長く続く個人ブログの設計思想'
date: '2026-12-25'
summary: 'MarkdownファイルをGitで管理し、GitHub Pagesで高速配信するシンプル設計。技術選定からXでの拡散を意識したOGP最適化まで実践解説。'
thumbnail: '../../assets/posts/2026-12-25-blog-architecture.jpg'
tags: ['Markdown', 'WebDev', 'GitHubPages']
featured: true
draft: false
---

## なぜ今、Markdown × GitHub Pagesなのか

個人ブログを長く続けるうえで最大の敵は「管理コスト」と「執筆の摩擦」です。CMSのアップデートやデータベースの保守に時間を取られるのではなく、手元のエディタで `.md` ファイルを開いて書き始められる環境が理想でした。

### 設計の3つのルール

1. **すべての記事は純粋なMarkdownで管理する**（将来の移行も容易）
2. **16:9のサムネイル画像を必須化する**（一覧の美しさとX投稿時のOGPを統一）
3. **余計な装飾を削ぎ落とし、文字と余白を主役にする**

```yaml
---
title: 'Markdownで構築する、長く続く個人ブログの設計思想'
date: '2026-12-25'
summary: '一覧とOGPに表示される記事の概要。'
thumbnail: '../../assets/posts/2026-12-25-blog-architecture.jpg'
tags: ['Markdown', 'WebDev']
---
```

> シンプルな制約を設けることで、毎回迷わずに記事を公開できるようになります。

## X（旧Twitter）へのシェアを前提にした導線設計

記事を書いたら必ずXに投稿するため、記事のFrontmatterに設定したサムネイルがそのまま `twitter:card` (`summary_large_image`) の絶対URLとして静的HTMLに出力されるように設計しています。
