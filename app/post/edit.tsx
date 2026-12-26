import { router, useLocalSearchParams } from 'expo-router';
import ErrorText from '@/components/ErrorText';
import HeaderClose from '@/components/HeaderClose';
import StatusText from '@/components/StatusText';
import PostForm from '@/components/post/PostForm';
import { useGetPostDetail, useUpdatePost } from '@/hooks/usePost';

export default function EditPostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const post = useGetPostDetail(id);
  const updatePostMutation = useUpdatePost();

  return (
    <>
      <HeaderClose />
      {post.isPending ? (
        <StatusText>Loading the post…</StatusText>
      ) : post.isError ? (
        <ErrorText
          message={post.error.message}
          isRetrying={post.isFetching}
          onRetry={() => post.refetch()}
        />
      ) : (
        <PostForm
          defaultValues={{
            role: post.data.role,
            places: post.data.places,
            title: post.data.title,
            body: post.data.body,
          }}
          submitLabel="Save"
          isPending={updatePostMutation.isPending}
          errorMessage={updatePostMutation.error?.message}
          onSubmit={(request) =>
            updatePostMutation.mutate(
              { id, ...request },
              { onSuccess: () => router.back() },
            )
          }
        />
      )}
    </>
  );
}
