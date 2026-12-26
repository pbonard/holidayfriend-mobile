import { Keyboard } from 'react-native';
import { router } from 'expo-router';
import {
  useBlockChat,
  useCheckBlock,
  useLeaveChat,
  useReportUser,
} from '@/hooks/useChat';
import { useOptions } from '@/hooks/useOptions';
import { confirm, showError } from '@/util/confirm';

// a chat's more button. leaving, blocking and reporting ask first, unblocking is done at once
export function useChatOptions({
  roomId,
  name,
  onSelectMessages,
  onLeft,
}: {
  roomId: string;
  name: string;
  // starts choosing messages to delete. not given when there's nothing to choose
  onSelectMessages?: () => void;
  onLeft: () => void;
}) {
  const showOptions = useOptions();
  const leaveChatMutation = useLeaveChat(roomId);
  const blockChatMutation = useBlockChat(roomId);
  const reportUserMutation = useReportUser(roomId);
  // whether they're blocked: Block or Unblock, once it's known
  const didBlock = useCheckBlock(roomId).data?.didBlock;
  const who = name || 'them';

  const unblock = () =>
    blockChatMutation.mutate(false, {
      onError: (error) =>
        showError(error, `Couldn't unblock ${who}. They stay blocked.`),
    });

  const block = () =>
    confirm({
      title: `Block ${who}?`,
      description:
        "You won't get their messages. They aren't told, and you can unblock them from this menu.",
      confirmLabel: 'Block',
      fallbackError: "Couldn't block them.",
      onConfirm: () => blockChatMutation.mutateAsync(true),
    });

  const report = () =>
    confirm({
      title: `Report ${who}?`,
      description: didBlock
        ? "They're banned if enough people report them. They aren't told who did."
        : "You won't get their messages, and they're banned if enough people report them. They aren't told who did, and you can unblock them from this menu.",
      confirmLabel: didBlock ? 'Report' : 'Report and block',
      fallbackError: "Couldn't report them.",
      doneMessage:
        "Thanks for telling us. They're blocked, and banned if enough people report them.",
      onConfirm: () => reportUserMutation.mutateAsync(),
    });

  const leave = () =>
    confirm({
      title: 'Leave this chat?',
      description: `The messages with ${who} are removed for you. They keep theirs. To chat again, send them an invite.`,
      confirmLabel: 'Leave',
      fallbackError: "Couldn't leave the chat.",
      onConfirm: async () => {
        await leaveChatMutation.mutateAsync();
        onLeft();
      },
    });

  return () => {
    Keyboard.dismiss();
    showOptions([
      {
        label: 'View profile',
        onPress: () =>
          router.push(
            { pathname: '/profile/[id]', params: { id: roomId } },
            { dangerouslySingular: true },
          ),
      },
      onSelectMessages && {
        label: 'Select messages',
        onPress: onSelectMessages,
      },
      didBlock !== undefined && {
        label: didBlock ? 'Unblock' : 'Block',
        danger: !didBlock,
        onPress: didBlock ? unblock : block,
      },
      {
        // blocks too, unless they already are
        label: didBlock ? 'Report' : 'Report and block',
        danger: true,
        onPress: report,
      },
      { label: 'Leave chat', danger: true, onPress: leave },
    ]);
  };
}
