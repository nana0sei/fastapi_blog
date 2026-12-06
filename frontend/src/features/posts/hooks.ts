"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { userKeys } from "@/features/users/hooks";

import type { Post } from "@/lib/entities/post";

import { createPost, deletePost, getPost, getPosts, replacePost } from "./api";
import { sortNewestFirst } from "./utils";

export const postKeys = {
  all: ["posts"] as const,
  list: () => [...postKeys.all, "list"] as const,
  detail: (id: number) => [...postKeys.all, "detail", id] as const,
};

export function usePosts() {
  return useQuery({
    queryKey: postKeys.list(),
    queryFn: getPosts,
    select: sortNewestFirst,
  });
}

export function usePost(id: number) {
  return useQuery({ queryKey: postKeys.detail(id), queryFn: () => getPost(id) });
}

export function useCreatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPost,
    onSuccess: (post) => {
      queryClient.setQueryData(postKeys.detail(post.id), post);
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: postKeys.list() }),
        queryClient.invalidateQueries({ queryKey: userKeys.posts(post.user_id) }),
      ]);
    },
  });
}

export function useReplacePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: replacePost,
    onSuccess: (post) => {
      // Read before overwriting: the author may have changed
      const previous = queryClient.getQueryData<Post>(postKeys.detail(post.id));
      queryClient.setQueryData(postKeys.detail(post.id), post);

      const authorIds = new Set([post.user_id]);
      if (previous) authorIds.add(previous.user_id);

      return Promise.all([
        queryClient.invalidateQueries({ queryKey: postKeys.list() }),
        ...[...authorIds].map((id) =>
          queryClient.invalidateQueries({ queryKey: userKeys.posts(id) }),
        ),
      ]);
    },
  });
}

/** Takes the whole post so the author's post list can be invalidated too */
export function useDeletePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (post: Post) => deletePost(post.id),
    onSuccess: (_, post) => {
      queryClient.removeQueries({
        queryKey: postKeys.detail(post.id),
        exact: true,
      });
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: postKeys.list() }),
        queryClient.invalidateQueries({ queryKey: userKeys.posts(post.user_id) }),
      ]);
    },
  });
}
