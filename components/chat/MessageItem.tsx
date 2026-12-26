import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ThemedText from '@/components/ThemedText';
import ImageMessage from '@/components/chat/ImageMessage';
import VideoMessage from '@/components/chat/VideoMessage';
import VoiceMessage from '@/components/chat/VoiceMessage';
import { colors } from '@/constants';
import { isBlockEvent, previewOf } from '@/db/message';
import type { MessagingResponse } from '@/types/chat';
import { dayLabel, timeOfId } from '@/util/time';

interface MessageItemProps {
  message: MessagingResponse;
  // one's own: on the right, in the accent
  mine: boolean;
  // the first of its day: the day's pill goes above it
  isDayFirst: boolean;
  // the other person's, for a block's pill
  name: string;
  onLongPress?: () => void;
  // while messages are chosen to delete: a tap anywhere on it toggles it
  selection?: { selected: boolean; onToggle: () => void };
}

export default function MessageItem({
  message,
  mine,
  isDayFirst,
  name,
  onLongPress,
  selection,
}: MessageItemProps) {
  const sent = timeOfId(message.id);
  const dayPill = isDayFirst && <Pill>{dayLabel(sent)}</Pill>;

  // one's own blocking or unblocking
  if (isBlockEvent(message)) {
    return (
      <View style={styles.rows}>
        {dayPill}
        <Pill>
          {`${message.contentType === 'block' ? 'You blocked' : 'You unblocked'} ${name || 'them'}`}
        </Pill>
      </View>
    );
  }

  const content = (
    <View style={[styles.message, mine && styles.mine]}>
      <Content message={message} mine={mine} onLongPress={onLongPress} />
      <ThemedText style={styles.time}>
        {sent.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        })}
      </ThemedText>
    </View>
  );

  return (
    <View style={styles.rows}>
      {dayPill}
      {selection ? (
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: selection.selected }}
          accessibilityLabel={previewOf(message)}
          onPress={selection.onToggle}
          style={styles.selectable}
        >
          <View style={[styles.check, selection.selected && styles.checked]}>
            {selection.selected && (
              <Ionicons name="checkmark" size={16} color={colors.TEXT} />
            )}
          </View>
          {/* its photos don't open then */}
          <View pointerEvents="none" style={styles.selectableMessage}>
            {content}
          </View>
        </Pressable>
      ) : (
        content
      )}
    </View>
  );
}

function Content({
  message: { contentType, contents },
  mine,
  onLongPress,
}: Pick<MessageItemProps, 'message' | 'mine' | 'onLongPress'>) {
  switch (contentType) {
    case 'image':
      return contents.map((filename) => (
        <ImageMessage
          key={filename}
          filename={filename}
          onLongPress={onLongPress}
        />
      ));
    case 'video':
      return contents.map((filename) => (
        <VideoMessage
          key={filename}
          filename={filename}
          onLongPress={onLongPress}
        />
      ));
    case 'audio':
      return (
        <VoiceMessage filename={contents[0]} onLongPress={onLongPress} />
      );
    default:
      // a text's, or an accepted invite's
      return (
        <Pressable
          onLongPress={onLongPress}
          style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}
        >
          <ThemedText style={styles.text}>{contents[0] ?? ''}</ThemedText>
        </Pressable>
      );
  }
}

function Pill({ children }: { children: string }) {
  return (
    <View style={styles.pill}>
      <ThemedText style={styles.pillText}>{children}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  rows: {
    gap: 12,
  },
  message: {
    alignItems: 'flex-start',
    alignSelf: 'flex-start',
    gap: 4,
    maxWidth: '82%',
  },
  mine: {
    alignItems: 'flex-end',
    alignSelf: 'flex-end',
  },
  bubble: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 18,
  },
  bubbleMine: {
    borderBottomRightRadius: 6,
    backgroundColor: colors.ACCENT,
  },
  bubbleTheirs: {
    borderBottomLeftRadius: 6,
    backgroundColor: colors.SURFACE,
  },
  text: {
    lineHeight: 22,
  },
  time: {
    paddingHorizontal: 4,
    fontSize: 12,
    color: colors.MUTED,
  },
  pill: {
    alignSelf: 'center',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colors.CONTROL,
  },
  pillText: {
    fontSize: 13,
    color: colors.MUTED,
  },
  selectable: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  check: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 24,
    height: 24,
    borderWidth: 1.5,
    borderColor: colors.MUTED,
    borderRadius: 12,
  },
  checked: {
    borderColor: colors.ACCENT,
    backgroundColor: colors.ACCENT,
  },
  selectableMessage: {
    flex: 1,
  },
});
