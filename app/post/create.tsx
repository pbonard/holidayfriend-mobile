import { router } from 'expo-router';
import HeaderClose from '@/components/HeaderClose';
import PostForm from '@/components/post/PostForm';
import { useCreatePost } from '@/hooks/usePost';
import type { PostFormValue } from '@/types/post';

const EMPTY: PostFormValue = {
  role: 'traveler',
  places: [],
  title: '',
  body: '',
};

export default function CreatePostScreen() {
  const createPostMutation = useCreatePost();
  return (
    <>
      <HeaderClose />
      <PostForm
        defaultValues={EMPTY}
        submitLabel="Publish"
        isPending={createPostMutation.isPending}
        errorMessage={createPostMutation.error?.message}
        onSubmit={(request) =>
          createPostMutation.mutate(request, {
            onSuccess: () => router.back(),
          })
        }
      />
    </>
  );
}
