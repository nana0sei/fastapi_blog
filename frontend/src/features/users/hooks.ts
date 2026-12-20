"use client";

import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { logout } from "@/features/auth/api";
import { authKeys } from "@/features/auth/keys";
import { POSTS_PAGE_SIZE, postKeys } from "@/features/posts/hooks";
import type { UserPrivate } from "@/lib/entities/user";
import { nextPageSkip } from "@/lib/utils";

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
  /** Prefix of every page of the list, for invalidation */
  lists: () => [...userKeys.all, "list"] as const,
  list: (skip: number) => [...userKeys.lists(), { skip }] as const,
  detail: (id: number) => [...userKeys.all, "detail", id] as const,
  posts: (id: number) => [...userKeys.all, "detail", id, "posts"] as const,
};

/** Fixed page size for the authors list; pagination only moves `skip` */
export const USERS_PAGE_SIZE = 10;

export function useUsers(skip: number) {
  return useQuery({
    queryKey: userKeys.list(skip),
    queryFn: () => getUsers({ skip, limit: USERS_PAGE_SIZE }),
    // Keep showing the current page while the next one loads
    placeholderData: keepPreviousData,
  });
}

export function useUser(id: number) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => getUser(id),
  });
}

export function useUserPosts(id: number) {
  return useInfiniteQuery({
    queryKey: userKeys.posts(id),
    queryFn: ({ pageParam }) =>
      getUserPosts(id, { skip: pageParam, limit: POSTS_PAGE_SIZE }),
    initialPageParam: 0,
    getNextPageParam: nextPageSkip,
    select: (data) => data.pages.flatMap((page) => page.posts),
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUser,
    onSuccess: (user) => {
      queryClient.setQueryData(userKeys.detail(user.id), user);
      return queryClient.invalidateQueries({ queryKey: userKeys.lists() });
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
      queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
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
        queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: postKeys.all }),
      ]);
    },
  });
}
