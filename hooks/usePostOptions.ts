import { router } from 'expo-router';
import { useDeletePost, useMarkNotInterested, useReportPost } from '@/hooks/usePost';
import { useMyProfileBrief } from '@/hooks/useProfile';
import { useOptions } from '@/hooks/useOptions';
import type { PostFeedItem } from '@/types/post';
import { confirm, showError } from '@/util/confirm';

// a post's more button, on its card and on its page: edit or delete one's own, hide or report someone else's.
// onDeleted leaves the page of a post that's gone
export function usePostOptions(
  post: Pick<PostFeedItem, 'id' | 'authorId'>,
  { canHide, onDeleted }: { canHide: boolean; onDeleted?: () => void },
) {
  const showOptions = useOptions();
  const myId = useMyProfileBrief().data?.id;
  const deletePostMutation = useDeletePost();
  const reportPostMutation = useReportPost();
  const markNotInterestedMutation = useMarkNotInterested();
  const isMine = myId === post.authorId;

  const deleteIt = () =>
    confirm({
      title: 'Delete this post?',
      description:
        "It's gone for good, from every city it's in. Invites you got from it stay.",
      confirmLabel: 'Delete',
      fallbackError: "Couldn't delete the post.",
      onConfirm: async () => {
        await deletePostMutation.mutateAsync(post.id);
        onDeleted?.();
      },
    });

  const report = () =>
    confirm({
      title: 'Report this post?',
      description:
        "We'll check it against our rules, like hate, harassment, scams or ads, and take it down if it breaks them. The author isn't told who reported it.",
      confirmLabel: 'Report',
      fallbackError: "Couldn't report the post.",
      doneMessage:
        "Thanks for telling us. We'll check it against our rules and take it down if it breaks them.",
      onConfirm: () => reportPostMutation.mutateAsync(post.id),
    });

  const show = () =>
    showOptions(
      isMine
        ? [
            {
              label: 'Edit post',
              onPress: () =>
                router.push({
                  pathname: '/post/edit',
                  params: { id: post.id },
                }),
            },
            { label: 'Delete post', danger: true, onPress: deleteIt },
          ]
        : [
            canHide && {
              label: 'Not interested',
              onPress: () =>
                markNotInterestedMutation.mutate(post.id, {
                  onError: (error) =>
                    showError(error, "Couldn't hide the post."),
                }),
            },
            { label: 'Report post', danger: true, onPress: report },
          ],
    );

  // nothing to offer until it's known whose it is
  return { isMine, isReady: myId !== undefined, show };
}
