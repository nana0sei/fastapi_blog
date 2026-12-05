"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { sortNewestFirst } from "@/features/posts/utils";

import { createUser, getUser, getUserPosts, getUsers } from "./api";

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
  return useQuery({ queryKey: userKeys.detail(id), queryFn: () => getUser(id) });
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
