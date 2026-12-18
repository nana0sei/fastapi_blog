"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { logout } from "@/features/auth/api";
import { authKeys } from "@/features/auth/keys";
import { postKeys } from "@/features/posts/hooks";
import type { UserPrivate } from "@/lib/entities/user";
import { sortNewestFirst } from "@/features/posts/utils";

import {
  createUser,
  deleteProfilePicture,
  deleteUser,
  getUser,
  getUserPosts,
  getUsers,
  updateUser,
  uploadProfilePicture,
} from "./api";

export const userKeys = {
  all: ["users"] as const,
  list: () => [...userKeys.all, "list"] as const,
  detail: (id: number) => [...userKeys.all, "detail", id] as const,
  posts: (id: number) => [...userKeys.all, "detail", id, "posts"] as const,
};

export function useUsers() {
  return useQuery({ queryKey: userKeys.list(), queryFn: getUsers });
}

export function useUser(id: number) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => getUser(id),
  });
}

export function useUserPosts(id: number) {
  return useQuery({
    queryKey: userKeys.posts(id),
    queryFn: () => getUserPosts(id),
    select: sortNewestFirst,
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUser,
    onSuccess: (user) => {
      queryClient.setQueryData(userKeys.detail(user.id), user);
      return queryClient.invalidateQueries({ queryKey: userKeys.list() });
    },
  });
}

/** Caches a user returned by an update and refreshes everything that embeds them */
function useSyncUpdatedUser() {
  const queryClient = useQueryClient();

  return (user: UserPrivate) => {
    queryClient.setQueryData(userKeys.detail(user.id), user);
    queryClient.setQueryData<UserPrivate | null>(authKeys.me(), (me) =>
      me?.id === user.id ? user : me,
    );
    // Posts embed their author, so every cached post may be stale
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: userKeys.list() }),
      queryClient.invalidateQueries({ queryKey: userKeys.posts(user.id) }),
      queryClient.invalidateQueries({ queryKey: postKeys.all }),
    ]);
  };
}

export function useUpdateUser() {
  return useMutation({
    mutationFn: updateUser,
    onSuccess: useSyncUpdatedUser(),
  });
}

export function useUploadProfilePicture() {
  return useMutation({
    mutationFn: uploadProfilePicture,
    onSuccess: useSyncUpdatedUser(),
  });
}

export function useDeleteProfilePicture() {
  return useMutation({
    mutationFn: deleteProfilePicture,
    onSuccess: useSyncUpdatedUser(),
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteUser,
    onSuccess: async (_, id) => {
      // Deleted your own account: end the session too
      const me = queryClient.getQueryData<UserPrivate | null>(authKeys.me());
      if (me?.id === id) {
        await logout();
        queryClient.setQueryData(authKeys.me(), null);
      }
      // Also drops the user's posts query, which sits under the detail key
      queryClient.removeQueries({ queryKey: userKeys.detail(id) });
      // Their posts go with them
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: userKeys.list() }),
        queryClient.invalidateQueries({ queryKey: postKeys.all }),
      ]);
    },
  });
}
