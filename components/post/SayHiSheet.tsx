import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Toast from 'react-native-toast-message';
import Button from '@/components/Button';
import FieldError from '@/components/FieldError';
import Sheet from '@/components/Sheet';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';
import { useSendInvite } from '@/hooks/useInvite';

const MESSAGE_MAX = 300;

interface SayHiProps {
  userId: string;
  // '' when their profile is gone
  name: string;
  // the post it's sent from, none from a profile
  postId?: string;
  onClose: () => void;
}

// an invite with a message: accepted, it starts a chat
export default function SayHiSheet({
  open,
  ...props
}: SayHiProps & { open: boolean }) {
  return (
    <Sheet
      open={open}
      onClose={props.onClose}
      title={`Say hi to ${props.name || 'them'}`}
    >
      <SayHiForm {...props} />
    </Sheet>
  );
}

// inside the sheet, so it starts empty each time it opens
function SayHiForm({ userId, name, postId, onClose }: SayHiProps) {
  const [message, setMessage] = useState('');
  const sendInviteMutation = useSendInvite();

  const send = () =>
    sendInviteMutation.mutate(
      { toUserId: userId, message: message.trim(), postId },
      {
        onSuccess: () => {
          onClose();
          Toast.show({
            type: 'success',
            text1: `Sent. ${name || 'They'} will see it in their invites.`,
          });
        },
      },
    );

  return (
    <View style={styles.form}>
      <TextInput
        accessibilityLabel={`Message to ${name || 'them'}`}
        autoFocus
        keyboardAppearance="dark"
        maxLength={MESSAGE_MAX}
        multiline
        placeholder="Introduce yourself and say what you'd like to do together…"
        placeholderTextColor={colors.PLACEHOLDER}
        value={message}
        onChangeText={setMessage}
        style={styles.input}
      />
      <ThemedText style={styles.count}>
        {message.length}/{MESSAGE_MAX}
      </ThemedText>
      {/* the server's words: already invited, already chatting, and such */}
      <FieldError message={sendInviteMutation.error?.message} />
      <Button
        label="Send"
        disabled={!message.trim()}
        loading={sendInviteMutation.isPending}
        onPress={send}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 10,
  },
  input: {
    minHeight: 116,
    maxHeight: 220,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.BORDER,
    borderRadius: 12,
    backgroundColor: colors.INPUT,
    fontSize: 16,
    lineHeight: 23,
    textAlignVertical: 'top',
    color: colors.TEXT,
  },
  count: {
    alignSelf: 'flex-end',
    fontSize: 13,
    color: colors.MUTED,
  },
});
