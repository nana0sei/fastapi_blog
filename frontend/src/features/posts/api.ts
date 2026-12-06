import { apiClient } from "@/lib/api-client";
import type { Post, PostCreate } from "@/lib/entities/post";

export async function getPosts() {
  const { data } = await apiClient.get<Post[]>("/posts");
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
