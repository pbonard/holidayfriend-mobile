import { StyleSheet } from 'react-native';
import ThemedText from '@/components/ThemedText';
import VoicePlayer from '@/components/chat/VoicePlayer';
import { colors } from '@/constants';
import { useMediaUri } from '@/hooks/useChat';

export default function VoiceMessage({
  filename,
  onLongPress,
}: {
  filename: string;
  onLongPress?: () => void;
}) {
  const media = useMediaUri('audio', filename);
  return media.uri ? (
    <VoicePlayer
      uri={media.uri}
      label="voice message"
      onLongPress={onLongPress}
    />
  ) : (
    <ThemedText style={styles.placeholder}>
      {media.isError ? 'Voice message unavailable' : 'Voice message'}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    paddingVertical: 18,
    paddingHorizontal: 14,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: colors.CONTROL,
    fontSize: 14,
    color: colors.MUTED,
  },
});
