import type { User } from "./user";

/** Mirrors `PostResponse` in schemas.py */
export interface Post {
  id: number;
  title: string;
  content: string;
  user_id: number;
  /** ISO 8601 datetime string */
  date_posted: string;
  author: User;
  /** Number of likes */
  likes: number;
}

/**
 * Mirrors `PostCreate` in schemas.py. Also the body of `PUT /api/posts/{id}`.
 * The author is the signed-in user (taken from the token), never sent.
 */
export interface PostCreate {
  title: string;
  content: string;
}


/** Mirrors `PaginatedPostResponse` in schemas.py (`GET /api/posts`) */
export interface PaginatedPosts {
  posts: Post[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
}
