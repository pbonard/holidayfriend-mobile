import { Platform } from 'react-native';
import {
  AudioModule,
  RecordingPresets,
  requestNotificationPermissionsAsync,
  type AudioRecorder,
} from 'expo-audio';
import { File } from 'expo-file-system';

// android silences the microphone of an app in the background, and ios suspends one that has no audio going, unless
// it's recording. so a call records too, small and never kept: on android that runs expo-audio's microphone service.
// started once the audio mode allows recording in the background. the call goes on without it when it can't record.
// stop resolves once the service is gone too, and has to be done before the audio mode is set back: expo-audio leaves
// the service running otherwise
export function keepCallAlive(): { stop: () => Promise<void> } {
  let recorder: AudioRecorder | null = null;

  const start = async () => {
    // the service shows a notification, and android 13 on doesn't record without the permission to
    if (Platform.OS === 'android') await requestNotificationPermissionsAsync();
    const { android, ios, web, ...common } = RecordingPresets.LOW_QUALITY;
    const created = new AudioModule.AudioRecorder({
      ...common,
      ...Platform.select<object>({ android, ios, default: web }),
    });
    recorder = created;
    await created.prepareToRecordAsync();
    created.record();
  };

  const started = start().catch(() => undefined);

  return {
    stop: async () => {
      // stopping halfway through its start would leave the service behind
      await started;
      if (!recorder) return;
      const { uri } = recorder;
      await recorder.stop().catch(() => undefined);
      recorder.release();
      recorder = null;
      try {
        if (uri) new File(uri).delete();
      } catch {
        // it's in the cache, which the phone empties
      }
    },
  };
}
