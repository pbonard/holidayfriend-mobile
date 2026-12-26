import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Avatar from '@/components/Avatar';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';
import { isBlockEvent, previewOf } from '@/db/message';
import { useMyId } from '@/hooks/useChat';
import { useGetProfileBrief } from '@/hooks/useProfile';
import type { ChatPreview } from '@/types/chat';
import { timeAgo, timeOfId } from '@/util/time';

// a chat in the list: the other person, the latest message and when. bold and bright while something's unread
export default function ChatPreviewItem({
  preview: { roomId, last, unread },
  now,
}: {
  preview: ChatPreview;
  // when "1m ago" is from, the list's clock
  now: Date;
}) {
  const myId = useMyId();
  const profile = useGetProfileBrief(roomId);
  const name = profile.data?.name || (profile.isPending ? '' : 'Someone');
  // "Blocked" says whose already
  const mine = last.fromId === myId && !isBlockEvent(last);
  const latest = `${mine ? 'You: ' : ''}${previewOf(last)}`;
  const time = timeAgo(timeOfId(last.id), now);

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${name}. ${unread ? 'Unread: ' : ''}${latest}. ${time}`}
      onPress={() =>
        router.push(
          { pathname: '/chat/[id]', params: { id: roomId } },
          { dangerouslySingular: true },
        )
      }
      style={({ pressed }) => [styles.item, pressed && styles.pressed]}
    >
      <Avatar name={name} size={52} />
      <View style={styles.text}>
        <View style={styles.row}>
          <ThemedText numberOfLines={1} style={styles.name}>
            {name}
          </ThemedText>
          <ThemedText style={styles.time}>{time}</ThemedText>
        </View>
        <View style={styles.row}>
          <ThemedText
            numberOfLines={1}
            style={[styles.last, unread && styles.unread]}
          >
            {latest}
          </ThemedText>
          {unread && <View style={styles.dot} />}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  pressed: {
    backgroundColor: colors.CONTROL,
  },
  text: {
    flex: 1,
    gap: 3,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  name: {
    flexShrink: 1,
    fontWeight: '700',
  },
  time: {
    fontSize: 13,
    color: colors.MUTED,
  },
  last: {
    flex: 1,
    fontSize: 15,
    color: colors.MUTED,
  },
  unread: {
    fontWeight: '700',
    color: colors.TEXT,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.LINK,
  },
});
