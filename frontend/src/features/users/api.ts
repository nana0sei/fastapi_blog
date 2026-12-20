import { apiClient } from "@/lib/api-client";
import type { PaginatedPosts } from "@/lib/entities/post";
import type {
  PaginatedUsers,
  User,
  UserCreate,
  UserPrivate,
  UserUpdate,
} from "@/lib/entities/user";

/** One page of users, by username. The backend caps `limit` at 100. */
export async function getUsers({ skip = 0, limit = 10 } = {}) {
  const { data } = await apiClient.get<PaginatedUsers>("/users", {
    params: { skip, limit },
  });
  return data;
}

export async function getUser(id: number) {
  const { data } = await apiClient.get<User>(`/users/${id}`);
  return data;
}

/** One page of a user's posts. The backend caps `limit` at 100. */
export async function getUserPosts(
  id: number,
  { skip = 0, limit = 10 } = {},
) {
  const { data } = await apiClient.get<PaginatedPosts>(`/users/${id}/posts`, {
    params: { skip, limit },
  });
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
