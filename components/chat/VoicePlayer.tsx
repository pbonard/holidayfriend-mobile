import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import IconButton from '@/components/IconButton';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';
import { formatDuration } from '@/util/time';

function known(seconds: number) {
  return Number.isFinite(seconds) ? seconds : 0;
}

// a recording: play and pause, a line of how far it's played that a tap moves along, and the time played of the length
export default function VoicePlayer({
  uri,
  label,
  onLongPress,
  style,
}: {
  uri: string;
  label: string;
  onLongPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const player = useAudioPlayer(uri);
  const status = useAudioPlayerStatus(player);
  const [lineWidth, setLineWidth] = useState(0);
  const duration = known(status.duration);
  const current = known(status.currentTime);
  const progress = duration > 0 ? Math.min(current / duration, 1) : 0;

  const toggle = async () => {
    if (status.playing) {
      player.pause();
      return;
    }
    // played to its end: from the start again
    if (duration > 0 && current >= duration - 0.1) await player.seekTo(0);
    player.play();
  };

  return (
    <Pressable onLongPress={onLongPress} style={[styles.player, style]}>
      <IconButton
        icon={status.playing ? 'pause' : 'play'}
        label={`${status.playing ? 'Pause' : 'Play'} ${label}`}
        size={18}
        onPress={() => void toggle()}
        style={styles.toggle}
      />
      <View style={styles.content}>
        <Pressable
          accessibilityLabel={`${label}, position`}
          hitSlop={12}
          onLayout={({ nativeEvent }) =>
            setLineWidth(nativeEvent.layout.width)
          }
          onPress={({ nativeEvent }) => {
            if (lineWidth === 0 || duration === 0) return;
            const at = Math.max(
              0,
              Math.min(nativeEvent.locationX / lineWidth, 1),
            );
            void player.seekTo(at * duration);
          }}
          onLongPress={onLongPress}
          style={styles.line}
        >
          <View
            pointerEvents="none"
            style={[styles.fill, { width: `${progress * 100}%` }]}
          />
        </Pressable>
        <ThemedText style={styles.time}>
          {formatDuration(current)} / {formatDuration(duration)}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  player: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: 240,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.CARD_BORDER,
    borderRadius: 14,
    backgroundColor: colors.CONTROL,
  },
  toggle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.ACCENT,
  },
  content: {
    flex: 1,
    gap: 6,
  },
  line: {
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
    backgroundColor: colors.BORDER,
  },
  fill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.LINK,
  },
  time: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    color: colors.MUTED,
  },
});
