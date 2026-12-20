import { apiClient } from "@/lib/api-client";
import type { PaginatedPosts, Post, PostCreate } from "@/lib/entities/post";

/** One page of posts, newest first. The backend caps `limit` at 100. */
export async function getPosts({ skip = 0, limit = 10 } = {}) {
  const { data } = await apiClient.get<PaginatedPosts>("/posts", {
    params: { skip, limit },
  });
  return data;
}

export async function getPost(id: number) {
  const { data } = await apiClient.get<Post>(`/posts/${id}`);
  return data;
}

export async function createPost(payload: PostCreate) {
  const { data } = await apiClient.post<Post>("/posts", payload);
  return data;
}

export async function replacePost({
  id,
  payload,
}: {
  id: number;
  payload: PostCreate;
}) {
  const { data } = await apiClient.put<Post>(`/posts/${id}`, payload);
  return data;
}

export async function deletePost(id: number) {
  await apiClient.delete(`/posts/${id}`);
}
