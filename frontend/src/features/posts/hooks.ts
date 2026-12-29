"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { userKeys } from "@/features/users/hooks";
import type { Post } from "@/lib/entities/post";
import { nextPageSkip } from "@/lib/utils";

import { createPost, deletePost, getPost, getPosts, replacePost } from "./api";

export const postKeys = {
  all: ["posts"] as const,
  list: () => [...postKeys.all, "list"] as const,
  detail: (id: number) => [...postKeys.all, "detail", id] as const,
};

/** Fills whole rows of the 1, 2 and 3 column grids */
export const POSTS_PAGE_SIZE = 12;

/** The feed, a page at a time (the backend already sorts newest first) */
export function usePosts() {
  return useInfiniteQuery({
    queryKey: postKeys.list(),
    queryFn: ({ pageParam }) =>
      getPosts({ skip: pageParam, limit: POSTS_PAGE_SIZE }),
    initialPageParam: 0,
    getNextPageParam: nextPageSkip,
    select: (data) => data.pages.flatMap((page) => page.posts),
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
      queryClient.setQueryData(postKeys.detail(post.id), post);
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: postKeys.list() }),
        queryClient.invalidateQueries({ queryKey: userKeys.posts(post.user_id) }),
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
