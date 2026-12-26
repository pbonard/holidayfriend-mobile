import { Pressable, StyleSheet, View } from 'react-native';
import ThemedText from '@/components/ThemedText';
import Photo from '@/components/chat/Photo';
import VideoPlayer from '@/components/chat/VideoPlayer';
import VoicePlayer from '@/components/chat/VoicePlayer';
import { colors } from '@/constants';
import { deletePending, retryPending, type PendingMessage } from '@/db/pending';
import { useMyId } from '@/hooks/useChat';
import { showError } from '@/util/confirm';

// one's own message until chat answers, dimmed: a text with "Sending…" under it, files with a line that fills as they
// go. not sent (it failed, or the app closed meanwhile), with Retry and Delete
export default function PendingMessageItem({ item }: { item: PendingMessage }) {
  const myId = useMyId();
  const percent = Math.round(item.progress * 100);

  const remove = async () => {
    if (!myId) return;
    try {
      await deletePending(myId, item.roomId, item.key);
    } catch (error) {
      showError(error, "Couldn't delete it.");
    }
  };

  return (
    <View style={styles.message}>
      <View style={styles.content}>
        {item.contentType === 'text' ? (
          <View style={styles.bubble}>
            <ThemedText style={styles.text}>{item.text}</ThemedText>
          </View>
        ) : (
          item.uris.map((uri) => {
            switch (item.contentType) {
              case 'image':
                return <Photo key={uri} uri={uri} />;
              case 'video':
                return <VideoPlayer key={uri} uri={uri} />;
              default:
                return <VoicePlayer key={uri} uri={uri} label="voice message" />;
            }
          })
        )}
      </View>
      {item.status === 'failed' ? (
        <View style={styles.failed}>
          <ThemedText accessibilityLiveRegion="polite" style={styles.notSent}>
            Not sent
          </ThemedText>
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => myId && retryPending(myId, item.key)}
          >
            <ThemedText style={styles.action}>Retry</ThemedText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => void remove()}
          >
            <ThemedText style={styles.action}>Delete</ThemedText>
          </Pressable>
        </View>
      ) : item.contentType === 'text' ? (
        <ThemedText style={styles.sending}>Sending…</ThemedText>
      ) : (
        <View
          accessibilityRole="progressbar"
          accessibilityLabel="Sending"
          accessibilityValue={{ min: 0, max: 100, now: percent }}
          style={styles.track}
        >
          <View style={[styles.fill, { width: `${percent}%` }]} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  message: {
    alignItems: 'flex-end',
    alignSelf: 'flex-end',
    gap: 6,
    maxWidth: '82%',
  },
  content: {
    alignItems: 'flex-end',
    gap: 4,
    opacity: 0.6,
  },
  bubble: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderBottomRightRadius: 6,
    backgroundColor: colors.ACCENT,
  },
  text: {
    lineHeight: 22,
  },
  failed: {
    flexDirection: 'row',
    gap: 14,
  },
  notSent: {
    fontSize: 13,
    color: colors.DANGER,
  },
  action: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.LINK,
  },
  sending: {
    paddingHorizontal: 4,
    fontSize: 12,
    color: colors.MUTED,
  },
  track: {
    width: 220,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    backgroundColor: colors.BORDER,
  },
  fill: {
    height: '100%',
    backgroundColor: colors.LINK,
  },
});
