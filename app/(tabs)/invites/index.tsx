import { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import ErrorText from '@/components/ErrorText';
import ListFooter from '@/components/ListFooter';
import StatusText from '@/components/StatusText';
import ThemedText from '@/components/ThemedText';
import InviteCard from '@/components/invite/InviteCard';
import { colors } from '@/constants';
import { useEndReached } from '@/hooks/useEndReached';
import { useInfiniteInvites } from '@/hooks/useInvite';

// the pending invites sent to the viewer, the newest first
export default function InvitesScreen() {
  const invites = useInfiniteInvites();
  const [refreshing, setRefreshing] = useState(false);
  const loaded = invites.data?.pages.flatMap((page) => page.invites) ?? [];
  const onEndReached = useEndReached(invites, loaded.length);
  const { refetch, isStale } = invites;

  // nothing says when one arrives, so coming back to the tab asks again once what's shown is a minute old
  useFocusEffect(
    useCallback(() => {
      if (isStale) void refetch();
    }, [isStale, refetch]),
  );

  const refresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  return (
    <FlatList
      data={loaded}
      keyExtractor={({ id }) => id}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.list}
      onEndReached={onEndReached}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => void refresh()}
          tintColor={colors.MUTED}
        />
      }
      ListHeaderComponent={
        <ThemedText style={styles.subtitle}>
          People who said hi to you. Accept to start chatting.
        </ThemedText>
      }
      renderItem={({ item }) => <InviteCard invite={item} />}
      ListEmptyComponent={
        invites.isError ? (
          <ErrorText
            message={invites.error.message}
            isRetrying={invites.isFetching}
            onRetry={() => refetch()}
          />
        ) : (
          <StatusText>
            {invites.isPending || invites.hasNextPage
              ? 'Loading invites…'
              : 'No invites right now.'}
          </StatusText>
        )
      }
      ListFooterComponent={
        loaded.length > 0 ? <ListFooter pages={invites} /> : null
      }
    />
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  subtitle: {
    marginBottom: 4,
    color: colors.MUTED,
  },
});
