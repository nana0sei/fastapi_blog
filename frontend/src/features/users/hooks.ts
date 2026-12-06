"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { postKeys } from "@/features/posts/hooks";
import { sortNewestFirst } from "@/features/posts/utils";

import {
  createUser,
  deleteUser,
  getUser,
  getUserPosts,
  getUsers,
  updateUser,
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

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUser,
    onSuccess: (user) => {
      queryClient.setQueryData(userKeys.detail(user.id), user);
      // Posts embed their author, so every cached post may be stale
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: userKeys.list() }),
        queryClient.invalidateQueries({ queryKey: userKeys.posts(user.id) }),
        queryClient.invalidateQueries({ queryKey: postKeys.all }),
      ]);
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteUser,
    onSuccess: (_, id) => {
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
