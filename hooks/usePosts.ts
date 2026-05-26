import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createPost, fetchPosts, updatePost } from '@/lib/api';
import { Post } from '@/types';

export function usePosts(companyId?: string) {
  const queryClient = useQueryClient();
  const queryKey = ['posts', companyId ?? null];

  const query = useQuery({
    queryKey,
    queryFn: () => fetchPosts(companyId),
  });

  const createMutation = useMutation({
    mutationFn: createPost,
    onMutate: async (newPost) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Post[]>(queryKey);
      queryClient.setQueryData<Post[]>(queryKey, (old) => [
        ...(old ?? []),
        { ...newPost, id: '__optimistic__' + Date.now() },
      ]);
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Omit<Post, 'id'>> }) =>
      updatePost(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Post[]>(queryKey);
      queryClient.setQueryData<Post[]>(queryKey, (old) =>
        (old ?? []).map((p) => (p.id === id ? { ...p, ...data } : p))
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  return { ...query, createMutation, updateMutation };
}
