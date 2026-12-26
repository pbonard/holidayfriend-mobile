import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';
import type { VoiceCallState } from '@/lib/voiceCall';
import { formatDuration } from '@/util/time';

function statusText({ status, otherMuted }: VoiceCallState, other: string) {
  switch (status) {
    case 'starting':
      return 'Starting call…';
    case 'waiting':
      return `Waiting for ${other}`;
    case 'connecting':
      return 'Connecting…';
    case 'connected':
      return otherMuted ? `${other} is muted` : 'In call';
    case 'reconnecting':
      return 'Reconnecting…';
    case 'left':
      return `${other} left`;
    case 'lost':
      return 'Connection lost';
  }
}

// how the call goes, or why the last one ended, under the name in the chat's header
export default function VoiceCallStatusText({
  name,
  call,
  error,
}: {
  name: string;
  // null while there's none
  call: VoiceCallState | null;
  error: string | null;
}) {
  if (!call) {
    return (
      error && (
        <ThemedText
          accessibilityRole="alert"
          style={[styles.line, styles.error]}
        >
          {error}
        </ThemedText>
      )
    );
  }
  return (
    <ThemedText
      accessibilityLiveRegion="polite"
      numberOfLines={1}
      style={styles.line}
    >
      {statusText(call, name || 'Someone')}
      {call.connectedAt !== null && (
        <>
          {' · '}
          <ElapsedTime since={call.connectedAt} />
        </>
      )}
    </ThemedText>
  );
}

// how long the two have been connected
function ElapsedTime({ since }: { since: number }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = setInterval(
      () => setSeconds((Date.now() - since) / 1000),
      1000,
    );
    return () => clearInterval(timer);
  }, [since]);
  return formatDuration(seconds);
}

const styles = StyleSheet.create({
  line: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.MUTED,
  },
  error: {
    color: colors.DANGER,
  },
});
