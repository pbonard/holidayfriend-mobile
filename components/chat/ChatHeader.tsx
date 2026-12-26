import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Avatar from '@/components/Avatar';
import IconButton from '@/components/IconButton';
import ThemedText from '@/components/ThemedText';
import VoiceCallStatusText from '@/components/chat/VoiceCallStatusText';
import { colors } from '@/constants';
import type { useVoiceCall } from '@/hooks/useVoiceCall';

interface ChatHeaderProps {
  roomId: string;
  name: string;
  // not given in a chat that can't be called
  voiceCall?: ReturnType<typeof useVoiceCall>;
  onShowOptions: () => void;
}

// who the chat is with, and the call: how it goes under their name, its buttons in place of the call button
export default function ChatHeader({
  roomId,
  name,
  voiceCall,
  onShowOptions,
}: ChatHeaderProps) {
  const call = voiceCall?.call;
  return (
    <View style={styles.header}>
      <IconButton
        icon="chevron-back"
        label="Back"
        size={26}
        onPress={() => router.back()}
      />
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${name || 'Someone'}'s profile`}
        onPress={() =>
          router.push(
            { pathname: '/profile/[id]', params: { id: roomId } },
            { dangerouslySingular: true },
          )
        }
        style={styles.person}
      >
        <Avatar name={name} size={36} />
        <View style={styles.who}>
          <ThemedText numberOfLines={1} style={styles.name}>
            {name}
          </ThemedText>
          {voiceCall && (
            <VoiceCallStatusText
              name={name}
              call={voiceCall.call}
              error={voiceCall.error}
            />
          )}
        </View>
      </Pressable>
      {voiceCall &&
        (call ? (
          <>
            <IconButton
              icon={call.muted ? 'mic-off' : 'mic'}
              label={call.muted ? 'Turn on your mic' : 'Turn off your mic'}
              size={20}
              onPress={voiceCall.toggleMute}
              style={[styles.round, call.muted && styles.muted]}
            />
            <IconButton
              icon="call"
              label="Leave call"
              size={20}
              onPress={voiceCall.hangUp}
              style={[styles.round, styles.hangUp]}
            />
          </>
        ) : (
          <IconButton
            icon="call-outline"
            label={`Call ${name || 'them'}`}
            disabled={!voiceCall.ready}
            onPress={voiceCall.start}
          />
        ))}
      <IconButton
        icon="ellipsis-vertical"
        label="Chat options"
        size={20}
        onPress={onShowOptions}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 56,
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderColor: colors.CARD_BORDER,
  },
  person: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  who: {
    flexShrink: 1,
  },
  name: {
    fontWeight: '700',
  },
  round: {
    borderRadius: 20,
    backgroundColor: colors.CONTROL,
  },
  muted: {
    backgroundColor: colors.ACCENT,
  },
  hangUp: {
    backgroundColor: '#b3382c',
    transform: [{ rotate: '135deg' }],
  },
});
