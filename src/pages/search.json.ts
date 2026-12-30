import type { APIRoute } from 'astro';
import { getPostSlug, getPublishedPosts, stripMarkdown } from '../utils/posts';

export const GET: APIRoute = async () => {
  const posts = await getPublishedPosts();

  const index = posts.map((post) => ({
    slug: getPostSlug(post),
    title: post.data.title,
    summary: post.data.summary,
    tags: post.data.tags,
    body: stripMarkdown(post.body),
  }));

  return new Response(JSON.stringify(index), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
