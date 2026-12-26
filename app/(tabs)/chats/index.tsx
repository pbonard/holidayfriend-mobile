import { useSyncExternalStore } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import ErrorText from '@/components/ErrorText';
import StatusText from '@/components/StatusText';
import ChatPreviewItem from '@/components/chat/ChatPreviewItem';
import { useChatPreviews } from '@/hooks/useChat';
import { useMyProfileBrief } from '@/hooks/useProfile';
import { getMinute, subscribeMinute } from '@/util/time';

// the chats kept on this phone, the newest first
export default function ChatsScreen() {
  const previews = useChatPreviews();
  const myProfile = useMyProfileBrief();
  const now = useSyncExternalStore(subscribeMinute, getMinute);

  return (
    <FlatList
      data={previews ?? []}
      keyExtractor={({ roomId }) => roomId}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.list}
      renderItem={({ item }) => <ChatPreviewItem preview={item} now={now} />}
      ListEmptyComponent={
        previews ? (
          <StatusText>
            No chats yet. Accept an invite, or say hi to someone, to start one.
          </StatusText>
        ) : myProfile.isError ? (
          <ErrorText
            message={myProfile.error.message}
            isRetrying={myProfile.isFetching}
            onRetry={() => myProfile.refetch()}
          />
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingBottom: 16,
  },
});
