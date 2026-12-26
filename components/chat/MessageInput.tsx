import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import {
  launchImageLibraryAsync,
  VideoExportPreset,
  type ImagePickerAsset,
} from 'expo-image-picker';
import FieldError from '@/components/FieldError';
import IconButton from '@/components/IconButton';
import MediaPreview from '@/components/chat/MediaPreview';
import VoiceInput from '@/components/chat/VoiceInput';
import {
  CHAT_MESSAGE_MAX,
  colors,
  FILE_MAX_BYTES,
  VIDEO_MAX_SECONDS,
} from '@/constants';
import { readDraft, saveDraft } from '@/db/chatDraft';
import { sendMedia, sendText } from '@/db/pending';
import type { MediaType } from '@/types/chat';

const NOT_KEPT = "Couldn't send it. Check that your phone has space left.";

interface MessageInputProps {
  myId: string;
  roomId: string;
  name: string;
  // the microphone is the call's
  inCall: boolean;
}

function problemOf(assets: ImagePickerAsset[]) {
  if (assets.some(({ fileSize }) => (fileSize ?? 0) > FILE_MAX_BYTES)) {
    return 'Files can be up to 1 GB.';
  }
  const tooLong = assets.some(
    ({ type, duration }) =>
      type === 'video' &&
      Math.floor((duration ?? 0) / 1000) > VIDEO_MAX_SECONDS,
  );
  return tooLong
    ? `Videos can be up to ${VIDEO_MAX_SECONDS} seconds long.`
    : null;
}

// the photos as one message, the videos as another, a recording or the text as its own. what's sent leaves here at
// once and shows at the end of the chat as pending (db/pending). the text being written is kept per chat
export default function MessageInput({
  myId,
  roomId,
  name,
  inCall,
}: MessageInputProps) {
  const [text, setText] = useState(() => readDraft(myId, roomId));
  const [picked, setPicked] = useState<ImagePickerAsset[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  // a call takes the microphone: what was being recorded is thrown away
  if (inCall && recording) setRecording(false);
  const canSend = picked.length > 0 || text.trim().length > 0;

  const changeText = (value: string) => {
    setText(value);
    saveDraft(myId, roomId, value);
  };

  const pick = async () => {
    setError(null);
    try {
      // the phone's own picker, which needs no permission
      const result = await launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        quality: 0.5,
        videoExportPreset: VideoExportPreset.H264_1920x1080,
        videoMaxDuration: VIDEO_MAX_SECONDS,
        shouldDownloadFromNetwork: true,
        allowsMultipleSelection: true,
      });
      if (result.canceled) return;
      const problem = problemOf(result.assets);
      if (problem) setError(problem);
      else setPicked((shown) => [...shown, ...result.assets]);
    } catch {
      setError("Couldn't open your photos.");
    }
  };

  const sendFiles = async (
    contentType: MediaType,
    files: { uri: string; mimeType: string }[],
  ) => {
    if (files.length === 0) return;
    try {
      await sendMedia(myId, roomId, contentType, files);
    } catch {
      setError(NOT_KEPT);
    }
  };

  const send = async () => {
    setError(null);
    if (picked.length > 0) {
      setPicked([]);
      const videos = picked.filter(({ type }) => type === 'video');
      const images = picked.filter(({ type }) => type !== 'video');
      void sendFiles(
        'image',
        images.map(({ uri, mimeType }) => ({
          uri,
          mimeType: mimeType ?? 'image/jpeg',
        })),
      );
      void sendFiles(
        'video',
        videos.map(({ uri, mimeType }) => ({
          uri,
          mimeType: mimeType ?? 'video/mp4',
        })),
      );
      return;
    }
    const message = text.trim();
    if (!message) return;
    changeText('');
    try {
      await sendText(myId, roomId, message);
    } catch {
      // back in the input, unless something else is being written already
      setText((current) => current || message);
      setError(NOT_KEPT);
    }
  };

  return (
    <View style={styles.bar}>
      <FieldError message={error ?? undefined} />
      {recording ? (
        <VoiceInput
          onCancel={() => setRecording(false)}
          onSend={(uri) => {
            setRecording(false);
            void sendFiles('audio', [{ uri, mimeType: 'audio/mp4' }]);
          }}
        />
      ) : (
        <View style={styles.row}>
          <IconButton
            icon="image-outline"
            label="Add photos or videos"
            onPress={() => void pick()}
            style={styles.square}
          />
          {picked.length > 0 ? (
            // in the input's place: a text typed before comes back once they're sent or taken off
            <View style={styles.input}>
              <MediaPreview
                assets={picked}
                onRemove={(index) =>
                  setPicked((shown) => shown.filter((_, at) => at !== index))
                }
              />
            </View>
          ) : (
            <TextInput
              accessibilityLabel={`Message to ${name || 'them'}`}
              keyboardAppearance="dark"
              maxLength={CHAT_MESSAGE_MAX}
              multiline
              placeholder="Message"
              placeholderTextColor={colors.PLACEHOLDER}
              value={text}
              onChangeText={changeText}
              style={[styles.input, styles.textInput]}
            />
          )}
          {canSend ? (
            <IconButton
              icon="arrow-up"
              label="Send"
              onPress={() => void send()}
              style={[styles.square, styles.send]}
            />
          ) : (
            <IconButton
              icon="mic-outline"
              label="Record a voice message"
              disabled={inCall}
              onPress={() => {
                setError(null);
                setRecording(true);
              }}
              style={styles.square}
            />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderColor: colors.CARD_BORDER,
    backgroundColor: colors.PAGE,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  square: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.CONTROL,
  },
  send: {
    backgroundColor: colors.ACCENT,
  },
  input: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderColor: colors.BORDER,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: colors.INPUT,
  },
  textInput: {
    maxHeight: 130,
    paddingTop: 11,
    paddingBottom: 11,
    paddingHorizontal: 16,
    fontSize: 16,
    lineHeight: 21,
    color: colors.TEXT,
  },
});
