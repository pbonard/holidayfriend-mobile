import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import IconButton from '@/components/IconButton';
import ThemedText from '@/components/ThemedText';
import VoicePlayer from '@/components/chat/VoicePlayer';
import { colors } from '@/constants';
import { IDLE_AUDIO } from '@/lib/voiceCall';
import { formatDuration } from '@/util/time';

// a recording that long stops by itself
const MAX_SECONDS = 5 * 60;

type Recording =
  | { step: 'starting' | 'recording' }
  | { step: 'recorded'; uri: string }
  | { step: 'failed'; message: string };

// in the input's place: recording at once, with how long so far. stopped, it plays back before it's sent
export default function VoiceInput({
  onCancel,
  onSend,
}: {
  onCancel: () => void;
  onSend: (uri: string) => void;
}) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const { durationMillis } = useAudioRecorderState(recorder, 250);
  const [recording, setRecording] = useState<Recording>({ step: 'starting' });
  const { step } = recording;
  const seconds = durationMillis / 1000;
  const tooLong = step === 'recording' && seconds >= MAX_SECONDS;

  useEffect(() => {
    let cancelled = false;
    const start = async () => {
      try {
        const { granted } = await requestRecordingPermissionsAsync();
        if (cancelled) return;
        if (!granted) {
          setRecording({
            step: 'failed',
            message: 'Allow the microphone in your phone’s settings to record.',
          });
          return;
        }
        await setAudioModeAsync({
          allowsRecording: true,
          playsInSilentMode: true,
        });
        await recorder.prepareToRecordAsync();
        if (cancelled) return;
        recorder.record();
        setRecording({ step: 'recording' });
      } catch {
        if (!cancelled) {
          setRecording({
            step: 'failed',
            message: "Couldn't use the microphone.",
          });
        }
      }
    };
    void start();
    return () => {
      // the recorder stops as it's let go of with the screen
      cancelled = true;
      setAudioModeAsync(IDLE_AUDIO).catch(() => undefined);
    };
  }, [recorder]);

  useEffect(() => {
    if (tooLong) void stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tooLong]);

  async function stop() {
    try {
      await recorder.stop();
      // out of recording, or ios plays it back quietly at the ear
      await setAudioModeAsync(IDLE_AUDIO);
      if (!recorder.uri) throw new Error('Nothing was recorded');
      setRecording({ step: 'recorded', uri: recorder.uri });
    } catch {
      setRecording({ step: 'failed', message: "Couldn't keep the recording." });
    }
  }

  return (
    <View style={styles.row}>
      <IconButton
        icon="trash-outline"
        label="Delete recording"
        size={20}
        onPress={onCancel}
        style={styles.square}
      />
      <View style={styles.middle}>
        {recording.step === 'recorded' ? (
          <VoicePlayer
            uri={recording.uri}
            label="recording"
            style={styles.player}
          />
        ) : recording.step === 'failed' ? (
          <ThemedText accessibilityRole="alert" style={styles.error}>
            {recording.message}
          </ThemedText>
        ) : (
          <View style={styles.status}>
            <View style={styles.dot} />
            <ThemedText style={styles.statusText}>
              {step === 'starting'
                ? 'Starting…'
                : `Recording ${formatDuration(seconds)}`}
            </ThemedText>
          </View>
        )}
      </View>
      {recording.step === 'recorded' ? (
        <IconButton
          icon="arrow-up"
          label="Send voice message"
          onPress={() => onSend(recording.uri)}
          style={[styles.square, styles.primary]}
        />
      ) : (
        <IconButton
          icon="stop"
          label="Stop recording"
          size={20}
          disabled={step !== 'recording'}
          onPress={() => void stop()}
          style={[styles.square, styles.primary]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  square: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.CONTROL,
  },
  primary: {
    backgroundColor: colors.ACCENT,
  },
  middle: {
    flex: 1,
  },
  player: {
    width: '100%',
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.DANGER,
  },
  statusText: {
    fontVariant: ['tabular-nums'],
  },
  error: {
    fontSize: 14,
    textAlign: 'center',
    color: colors.DANGER,
  },
});
