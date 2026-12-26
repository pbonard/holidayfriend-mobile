import { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import CitySearchButton from '@/components/CitySearchButton';
import ErrorText from '@/components/ErrorText';
import FeedTabs, { type FeedTab } from '@/components/FeedTabs';
import IconButton from '@/components/IconButton';
import ListFooter from '@/components/ListFooter';
import StatusText from '@/components/StatusText';
import ThemedText from '@/components/ThemedText';
import CreatePostCard from '@/components/post/CreatePostCard';
import PostCard from '@/components/post/PostCard';
import { colors } from '@/constants';
import { readLastExplored, saveLastExplored } from '@/db/lastExplored';
import { useEndReached } from '@/hooks/useEndReached';
import {
  useInfiniteCityPosts,
  useInfiniteRecommendedPosts,
} from '@/hooks/usePost';
import { useMyProfileBrief } from '@/hooks/useProfile';
import type { Place } from '@/types/post';
import { placeFromParams, placeLabel } from '@/util/citySearch';

function emptyMessage(tab: FeedTab, city: string) {
  switch (tab) {
    case 'for-you':
      return `Nothing to recommend in ${city} yet. Open and say hi to posts you like, and more like them will show here.`;
    case 'local':
      return `No locals have posted in ${city} yet.`;
    case 'traveler':
      return `No travelers have posted in ${city} yet.`;
    default:
      return `No posts in ${city} yet. Be the first one.`;
  }
}

// a city's posts. the city is the one picked (the route's params, which a post's city chip sets too), the one explored
// last, or the one of the viewer's profile
export default function ExploreScreen() {
  const params = useLocalSearchParams<{ country?: string; city?: string }>();
  const [lastExplored] = useState(readLastExplored);
  const [tab, setTab] = useState<FeedTab>('all');
  const [refreshing, setRefreshing] = useState(false);
  const myProfile = useMyProfileBrief();
  const basedIn: Place | null = myProfile.data
    ? {
        country: myProfile.data.basedInCountry,
        city: myProfile.data.basedInCity,
      }
    : null;
  const place = placeFromParams(params) ?? lastExplored ?? basedIn;

  const forYou = tab === 'for-you';
  const cityPosts = useInfiniteCityPosts(forYou ? null : place);
  const recommendedPosts = useInfiniteRecommendedPosts(forYou ? place : null);
  const posts = forYou ? recommendedPosts : cityPosts;
  const loaded = posts.data?.pages.flat() ?? [];
  const shown =
    tab === 'local' || tab === 'traveler'
      ? loaded.filter(({ role }) => role === tab)
      : loaded;
  const onEndReached = useEndReached(posts, shown.length);

  const country = place?.country;
  const city = place?.city;
  useEffect(() => {
    if (country && city) saveLastExplored({ country, city });
  }, [country, city]);

  const refresh = async () => {
    setRefreshing(true);
    await posts.refetch();
    setRefreshing(false);
  };

  const status = () => {
    if (!place) {
      return myProfile.isError ? (
        <ErrorText
          message="Couldn't load your city."
          isRetrying={myProfile.isFetching}
          onRetry={() => myProfile.refetch()}
        />
      ) : (
        <StatusText>Loading…</StatusText>
      );
    }
    if (posts.isError) {
      return (
        <ErrorText
          message={posts.error.message}
          isRetrying={posts.isFetching}
          onRetry={() => posts.refetch()}
        />
      );
    }
    if (posts.isPending || posts.hasNextPage) {
      return <StatusText>Loading posts…</StatusText>;
    }
    return <StatusText>{emptyMessage(tab, place.city)}</StatusText>;
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <IconButton
              icon="add"
              label="Create a post"
              size={28}
              onPress={() => router.push('/post/create')}
            />
          ),
        }}
      />
      <FlatList
        data={shown}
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
          <View style={styles.header}>
            <View>
              <ThemedText style={styles.eyebrow}>
                Currently exploring
              </ThemedText>
              <ThemedText accessibilityRole="header" style={styles.title}>
                {place ? placeLabel(place) : ' '}
              </ThemedText>
            </View>
            <CitySearchButton
              onPick={(picked) => router.setParams({ ...picked })}
            />
            {place && <CreatePostCard city={place.city} />}
            <FeedTabs tab={tab} onChange={setTab} />
          </View>
        }
        renderItem={({ item }) =>
          place && <PostCard post={item} place={place} />
        }
        ListEmptyComponent={status()}
        ListFooterComponent={
          shown.length > 0 ? <ListFooter pages={posts} /> : null
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 14,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  header: {
    gap: 16,
    paddingTop: 4,
  },
  eyebrow: {
    fontSize: 14,
    color: colors.MUTED,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.9,
    lineHeight: 39,
  },
});
