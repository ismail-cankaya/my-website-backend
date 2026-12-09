import { SAMPLE_BLOG_POSTS } from "./blog-posts.js";
import { MORE_SAMPLE_BLOG_POSTS } from "./more-blog-posts.js";
import { SAMPLE_NEWS_POSTS } from "./news-posts.js";
import type { Post } from "./types.js";

// Every sample post in one list (4 blog posts, 2 news). Only seedDatabase.ts reads this.
export const SAMPLE_POSTS: Post[] = [
  ...SAMPLE_BLOG_POSTS,
  ...MORE_SAMPLE_BLOG_POSTS,
  ...SAMPLE_NEWS_POSTS,
];
