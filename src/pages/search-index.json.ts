import type { APIRoute } from 'astro';
import { allPosts, postCategoryLabel, plainText, postUrl } from '../lib/blog';
export const GET: APIRoute = async () =>
  new Response(
    JSON.stringify(
      (await allPosts()).map((post) => ({
        title: post.data.title,
        category: postCategoryLabel(post),
        url: postUrl(post),
        description: post.data.description,
        body: plainText(post.body || ''),
        tags: post.data.tags,
      })),
    ),
    { headers: { 'Content-Type': 'application/json; charset=utf-8' } },
  );
