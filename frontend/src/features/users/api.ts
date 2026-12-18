import { apiClient } from "@/lib/api-client";
import type { Post } from "@/lib/entities/post";
import type {
  User,
  UserCreate,
  UserPrivate,
  UserUpdate,
} from "@/lib/entities/user";

export async function getUsers() {
  const { data } = await apiClient.get<User[]>("/users");
  return data;
}

export async function getUser(id: number) {
  const { data } = await apiClient.get<User>(`/users/${id}`);
  return data;
}

export async function getUserPosts(id: number) {
  const { data } = await apiClient.get<Post[]>(`/users/${id}/posts`);
  return data;
}

export async function createUser(payload: UserCreate) {
  const { data } = await apiClient.post<UserPrivate>("/users", payload);
  return data;
}

export async function updateUser({
  id,
  payload,
}: {
  id: number;
  payload: UserUpdate;
}) {
  const { data } = await apiClient.patch<UserPrivate>(`/users/${id}`, payload);
  return data;
}

export async function deleteUser(id: number) {
  await apiClient.delete(`/users/${id}`);
}

/** PATCH `/users/{id}/picture` (multipart, field `file`); returns the updated user */
export async function uploadProfilePicture({
  id,
  file,
}: {
  id: number;
  file: File;
}) {
  const body = new FormData();
  body.append("file", file);
  // Overrides the client's JSON default, which would make axios serialise the
  // FormData; the browser then sets multipart/form-data with its boundary
  const { data } = await apiClient.patch<UserPrivate>(
    `/users/${id}/picture`,
    body,
    { headers: { "Content-Type": "multipart/form-data" }, timeout: 30_000 },
  );
  return data;
}

/** DELETE `/users/{id}/picture`: back to the default avatar; returns the updated user */
export async function deleteProfilePicture(id: number) {
  const { data } = await apiClient.delete<UserPrivate>(`/users/${id}/picture`);
  return data;
}
