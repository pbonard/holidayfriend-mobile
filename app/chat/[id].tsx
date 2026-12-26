import { useState } from 'react';
import { KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PROFILE_NOT_FOUND } from '@/api/profile';
import ChatHeader from '@/components/chat/ChatHeader';
import MessageInput from '@/components/chat/MessageInput';
import MessageList from '@/components/chat/MessageList';
import MessageSelectionBar from '@/components/chat/MessageSelectionBar';
import { colors } from '@/constants';
import { usePendingMessages, useRoomMessages } from '@/hooks/useChat';
import { useChatOptions } from '@/hooks/useChatOptions';
import { useGetProfileBrief } from '@/hooks/useProfile';
import { useVoiceCall } from '@/hooks/useVoiceCall';

export default function ChatRoomScreen() {
  const { id: roomId } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { myId, messages, hasEarlier, loadEarlier, exists } =
    useRoomMessages(roomId);
  const pending = usePendingMessages(roomId);
  const profile = useGetProfileBrief(roomId);
  const gone = profile.isError && profile.error.message === PROFILE_NOT_FOUND;
  const name = profile.data?.name || (profile.isPending ? '' : 'Someone');
  const voiceCall = useVoiceCall(roomId);
  // messages go to someone who accepted an invite, and not to a profile that's gone
  const canWrite = exists && !gone;

  // the messages chosen to delete, null when not choosing. deleting goes to the other person too
  const [selected, setSelected] = useState<ReadonlySet<string> | null>(null);
  const canSelect = canWrite && (messages?.length ?? 0) > 0;
  const selecting = selected !== null && canSelect;
  // those still here: one deleted meanwhile, from another device, is no longer chosen
  const selectedIds =
    messages?.filter(({ id }) => selected?.has(id)).map(({ id }) => id) ?? [];

  const toggle = (id: string) => {
    setSelected((chosen) => {
      const next = new Set(chosen);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  };

  const showOptions = useChatOptions({
    roomId,
    name,
    onSelectMessages: canSelect ? () => setSelected(new Set()) : undefined,
    onLeft: () => router.back(),
  });

  return (
    <View
      style={[
        styles.screen,
        { paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
    >
      <ChatHeader
        roomId={roomId}
        name={name}
        voiceCall={canWrite || voiceCall.call ? voiceCall : undefined}
        onShowOptions={showOptions}
      />
      <KeyboardAvoidingView
        behavior="padding"
        // it's measured from under the header
        keyboardVerticalOffset={0}
        style={styles.body}
      >
        <MessageList
          messages={messages}
          hasEarlier={hasEarlier}
          onLoadEarlier={loadEarlier}
          pending={pending}
          myId={myId}
          name={name}
          onSelect={canSelect ? (id) => setSelected(new Set([id])) : undefined}
          selection={selecting ? { ids: selected, onToggle: toggle } : undefined}
        />
        {selecting && (
          <MessageSelectionBar
            roomId={roomId}
            name={name}
            ids={selectedIds}
            onDone={() => setSelected(null)}
          />
        )}
        {canWrite && myId && (
          // hidden while choosing, not gone: what was being written is still there after
          <View style={selecting && styles.hidden}>
            <MessageInput
              myId={myId}
              roomId={roomId}
              name={name}
              inCall={voiceCall.call !== null}
            />
          </View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.PAGE,
  },
  body: {
    flex: 1,
  },
  hidden: {
    display: 'none',
  },
});
