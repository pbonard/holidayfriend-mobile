import type { ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Avatar from '@/components/Avatar';
import Card from '@/components/Card';
import ErrorText from '@/components/ErrorText';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';
import { useDeleteAccount, useLogout } from '@/hooks/useAuth';
import { useMyProfileBrief } from '@/hooks/useProfile';
import { placeLabel } from '@/util/citySearch';
import { confirm, showError } from '@/util/confirm';

export default function AccountScreen() {
  const profile = useMyProfileBrief();
  const logoutMutation = useLogout();
  const deleteAccountMutation = useDeleteAccount();
  const leaving = logoutMutation.isPending || deleteAccountMutation.isPending;

  const deleteAccount = () =>
    confirm({
      title: 'Delete your account?',
      description:
        "Your profile, posts and chats are deleted for good. This can't be undone.",
      confirmLabel: 'Delete',
      fallbackError: "Couldn't delete your account.",
      onConfirm: () => deleteAccountMutation.mutateAsync(),
    });

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
    >
      {profile.data ? (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Your profile"
          onPress={() =>
            router.push({
              pathname: '/profile/[id]',
              params: { id: profile.data.id },
            })
          }
        >
          <Card style={styles.me}>
            <Avatar name={profile.data.name} size={60} />
            <View style={styles.who}>
              <ThemedText style={styles.name}>{profile.data.name}</ThemedText>
              <ThemedText style={styles.basedIn}>
                {placeLabel({
                  country: profile.data.basedInCountry,
                  city: profile.data.basedInCity,
                })}
              </ThemedText>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.MUTED} />
          </Card>
        </Pressable>
      ) : (
        profile.isError && (
          <ErrorText
            message={profile.error.message}
            isRetrying={profile.isFetching}
            onRetry={() => profile.refetch()}
          />
        )
      )}

      <Card style={styles.rows}>
        <Row
          icon="create-outline"
          label="Update profile"
          onPress={() => router.push('/onboarding/profile')}
        />
        <Row
          icon="log-out-outline"
          label="Log out"
          disabled={leaving}
          onPress={() =>
            logoutMutation.mutate(undefined, {
              onError: (error) => showError(error, "Couldn't log out."),
            })
          }
        />
        <Row
          icon="trash-outline"
          label="Delete account"
          danger
          disabled={leaving}
          onPress={deleteAccount}
        />
      </Card>
    </ScrollView>
  );
}

function Row({
  icon,
  label,
  danger = false,
  disabled = false,
  onPress,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  danger?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const color = danger ? colors.DANGER : colors.TEXT;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        pressed && styles.rowPressed,
        disabled && styles.rowDisabled,
      ]}
    >
      <Ionicons name={icon} size={21} color={color} />
      <ThemedText style={{ color }}>{label}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
    padding: 16,
  },
  me: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  who: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
  },
  basedIn: {
    fontSize: 15,
    color: colors.MUTED,
  },
  rows: {
    padding: 0,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  rowPressed: {
    backgroundColor: colors.CONTROL,
  },
  rowDisabled: {
    opacity: 0.6,
  },
});
