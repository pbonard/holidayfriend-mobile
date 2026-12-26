import { StyleSheet, View } from 'react-native';
import Button from '@/components/Button';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';
import { useDeleteMessages } from '@/hooks/useChat';
import { confirm } from '@/util/confirm';

// in the input's place while messages are chosen. deleted for both people. the ones that failed stay chosen, to try
// again
export default function MessageSelectionBar({
  roomId,
  name,
  ids,
  onDone,
}: {
  roomId: string;
  name: string;
  // the messages chosen, still in the chat
  ids: string[];
  onDone: () => void;
}) {
  const deleteMessagesMutation = useDeleteMessages(roomId);
  const count = ids.length;

  const remove = () =>
    confirm({
      title: `Delete ${count} ${count === 1 ? 'message' : 'messages'}?`,
      description: `${count === 1 ? "It's" : "They're"} deleted for you and ${name || 'them'}.`,
      confirmLabel: 'Delete',
      fallbackError: "Couldn't delete the messages.",
      onConfirm: async () => {
        await deleteMessagesMutation.mutateAsync(ids);
        onDone();
      },
    });

  return (
    <View style={styles.bar}>
      <Button
        label="Cancel"
        variant="secondary"
        onPress={onDone}
        style={styles.button}
      />
      <ThemedText accessibilityLiveRegion="polite" style={styles.count}>
        {count === 0 ? 'Select messages' : `${count} selected`}
      </ThemedText>
      <Button
        label="Delete"
        disabled={count === 0}
        loading={deleteMessagesMutation.isPending}
        onPress={remove}
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: 12,
    borderTopWidth: 1,
    borderColor: colors.CARD_BORDER,
  },
  button: {
    minWidth: 96,
    height: 44,
  },
  count: {
    flexShrink: 1,
    fontSize: 15,
    color: colors.MUTED,
  },
});
