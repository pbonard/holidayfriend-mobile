import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Button from '@/components/Button';
import Card from '@/components/Card';
import MoreButton from '@/components/MoreButton';
import PersonHeader from '@/components/PersonHeader';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';
import {
  useAcceptInvite,
  useDeclineInvite,
  useRemoveInvite,
  useReportInvite,
} from '@/hooks/useInvite';
import { useOptions } from '@/hooks/useOptions';
import type { InviteListItem } from '@/types/invite';
import { basedInLabel } from '@/util/citySearch';
import { confirm, showError } from '@/util/confirm';
import { timeAgo, timeOfId } from '@/util/time';

// the server's answer for one already answered (on another device) or sent again since with a new id
const INVITE_NOT_FOUND = 'Invite not found';

// who said hi, when, and their message. its own mutations, so one card's answer on its way doesn't hold up the others.
// answered, it leaves the list
export default function InviteCard({ invite }: { invite: InviteListItem }) {
  const showOptions = useOptions();
  const acceptInviteMutation = useAcceptInvite();
  const declineInviteMutation = useDeclineInvite();
  const reportInviteMutation = useReportInvite();
  const removeInvite = useRemoveInvite();
  const answering =
    acceptInviteMutation.isPending || declineInviteMutation.isPending;

  // one that's gone already leaves the list, as answered
  const onError = (error: Error) => {
    showError(error, "Couldn't answer the invite.");
    if (error.message === INVITE_NOT_FOUND) removeInvite(invite.id);
  };

  const accept = async () => {
    try {
      await acceptInviteMutation.mutateAsync(invite.id);
      // to the chat it starts, where its message arrives as the first
      router.push({
        pathname: '/chat/[id]',
        params: { id: invite.fromUserId },
      });
    } catch (error) {
      onError(error as Error);
    }
  };

  const decline = async () => {
    try {
      await declineInviteMutation.mutateAsync(invite.id);
    } catch (error) {
      onError(error as Error);
    }
  };

  const report = () =>
    confirm({
      title: 'Report this invite?',
      description:
        "It's declined, and we'll check its message against our rules, like hate, harassment, scams or ads. If it breaks them, the sender is banned. They aren't told who reported it.",
      confirmLabel: 'Report',
      fallbackError: "Couldn't report the invite.",
      doneMessage:
        "Thanks for telling us. It's declined, and we'll check it against our rules.",
      onConfirm: async () => {
        try {
          await reportInviteMutation.mutateAsync(invite.id);
        } catch (error) {
          if ((error as Error).message !== INVITE_NOT_FOUND) throw error;
        }
        removeInvite(invite.id);
      },
    });

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <PersonHeader
          userId={invite.fromUserId}
          name={invite.fromName}
          style={styles.person}
        >
          {invite.fromBasedIn && (
            <ThemedText style={styles.basedIn}>
              {basedInLabel(invite.fromBasedIn)}
            </ThemedText>
          )}
        </PersonHeader>
        <ThemedText style={styles.time}>
          {timeAgo(timeOfId(invite.id))}
        </ThemedText>
      </View>
      <ThemedText style={styles.message}>{invite.message}</ThemedText>
      <View style={styles.actions}>
        <Button
          label="Accept"
          disabled={answering}
          onPress={() => void accept()}
          style={styles.answer}
        />
        <Button
          label="Decline"
          variant="secondary"
          disabled={answering}
          onPress={() => void decline()}
          style={styles.answer}
        />
        <MoreButton
          disabled={answering}
          onPress={() =>
            showOptions([
              { label: 'Report invite', danger: true, onPress: report },
            ])
          }
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  person: {
    flex: 1,
  },
  basedIn: {
    fontSize: 14,
    color: colors.MUTED,
  },
  time: {
    marginTop: 3,
    fontSize: 13,
    color: colors.MUTED,
  },
  message: {
    lineHeight: 25,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  answer: {
    flex: 1,
    height: 46,
    paddingHorizontal: 12,
  },
});
