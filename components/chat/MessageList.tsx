import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';
import ErrorText from '@/components/ErrorText';
import StatusText from '@/components/StatusText';
import MessageItem from '@/components/chat/MessageItem';
import PendingMessageItem from '@/components/chat/PendingMessageItem';
import { colors } from '@/constants';
import { isBlockEvent } from '@/db/message';
import type { PendingMessage } from '@/db/pending';
import type { MessagingResponse } from '@/types/chat';
import { sameDay, timeOfId } from '@/util/time';

// how close to the bottom still counts as at it: a new message then scrolls into view
const NEAR_BOTTOM = 120;
// new messages come in at the start of the list (its bottom) without moving the ones being read
const KEEP_POSITION = {
  minIndexForVisible: 0,
  autoscrollToTopThreshold: NEAR_BOTTOM,
};

interface MessageListProps {
  // oldest first, the latest pages of the chat. undefined while the first is read
  messages: MessagingResponse[] | undefined;
  hasEarlier: boolean;
  onLoadEarlier: () => Promise<void>;
  // one's own messages on their way or not sent, after the messages (db/pending)
  pending: readonly PendingMessage[];
  myId: string | undefined;
  // the other person's
  name: string;
  // a long press on a message starts choosing, with that one
  onSelect?: (id: string) => void;
  // while messages are chosen to delete
  selection?: { ids: ReadonlySet<string>; onToggle: (id: string) => void };
}

type Row =
  | { key: string; message: MessagingResponse; isDayFirst: boolean }
  | { key: string; item: PendingMessage };

// oldest first, without a block or unblock that repeats the one before it: reporting someone blocked blocks them again
function withoutRepeatedBlocks(messages: MessagingResponse[]) {
  let last: string | undefined;
  return messages.filter((message) => {
    if (!isBlockEvent(message)) return true;
    const repeated = message.contentType === last;
    last = message.contentType;
    return !repeated;
  });
}

// the newest first, for a list that's upside down: its start is the bottom
function toRows(
  allMessages: MessagingResponse[],
  pending: readonly PendingMessage[],
): Row[] {
  const messages = withoutRepeatedBlocks(allMessages);
  const rows: Row[] = messages.map((message, index) => {
    const before = messages[index - 1];
    return {
      key: message.id,
      message,
      isDayFirst:
        !before || !sameDay(timeOfId(before.id), timeOfId(message.id)),
    };
  });
  pending.forEach((item) => rows.push({ key: item.key, item }));
  return rows.reverse();
}

export default function MessageList({
  messages,
  hasEarlier,
  onLoadEarlier,
  pending,
  myId,
  name,
  onSelect,
  selection,
}: MessageListProps) {
  const listRef = useRef<FlatList<Row>>(null);
  const loadingRef = useRef(false);
  const [earlier, setEarlier] = useState<'idle' | 'loading' | 'failed'>('idle');

  // to the bottom as one's own message starts on its way
  const pendingCount = pending.length;
  const pendingBefore = useRef(pendingCount);
  useEffect(() => {
    if (pendingCount > pendingBefore.current) {
      listRef.current?.scrollToOffset({ offset: 0, animated: true });
    }
    pendingBefore.current = pendingCount;
  }, [pendingCount]);

  const loadEarlier = async () => {
    if (!hasEarlier || loadingRef.current) return;
    loadingRef.current = true;
    setEarlier('loading');
    try {
      await onLoadEarlier();
      setEarlier('idle');
    } catch {
      setEarlier('failed');
    }
    loadingRef.current = false;
  };

  if (messages === undefined) return <View style={styles.list} />;
  const rows = toRows(messages, pending);
  if (rows.length === 0) {
    return (
      <View style={styles.list}>
        <StatusText>
          No messages here. A chat starts when an invite is accepted.
        </StatusText>
      </View>
    );
  }

  return (
    <FlatList
      ref={listRef}
      inverted
      data={rows}
      extraData={selection}
      keyExtractor={({ key }) => key}
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled"
      maintainVisibleContentPosition={KEEP_POSITION}
      onEndReached={() => {
        if (earlier !== 'failed') void loadEarlier();
      }}
      onEndReachedThreshold={0.6}
      style={styles.list}
      contentContainerStyle={styles.content}
      renderItem={({ item: row }) => {
        if ('item' in row) return <PendingMessageItem item={row.item} />;
        const { message, isDayFirst } = row;
        // a block's pill isn't one to delete
        const canSelect = !isBlockEvent(message);
        return (
          <MessageItem
            message={message}
            mine={message.fromId === myId}
            isDayFirst={isDayFirst}
            name={name}
            onLongPress={
              canSelect && onSelect ? () => onSelect(message.id) : undefined
            }
            selection={
              canSelect && selection
                ? {
                    selected: selection.ids.has(message.id),
                    onToggle: () => selection.onToggle(message.id),
                  }
                : undefined
            }
          />
        );
      }}
      // the top
      ListFooterComponent={
        earlier === 'failed' ? (
          <ErrorText
            message="Couldn't load earlier messages."
            isRetrying={false}
            onRetry={() => void loadEarlier()}
          />
        ) : earlier === 'loading' ? (
          <ActivityIndicator color={colors.MUTED} style={styles.loading} />
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  content: {
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  loading: {
    paddingVertical: 12,
  },
});
