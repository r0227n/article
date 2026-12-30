import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
import { getPostSlug, getPublishedPosts } from '../utils/posts';
import { withBase } from '../utils/url';

export const GET: APIRoute = async (context) => {
  const posts = await getPublishedPosts();

  return rss({
    title: SITE.fullTitle,
    description: SITE.description,
    site: new URL(withBase('/'), context.site ?? 'https://r0227n.github.io'),
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.summary,
      categories: post.data.tags,
      link: withBase(`/posts/${getPostSlug(post)}/`),
    })),
  });
};
