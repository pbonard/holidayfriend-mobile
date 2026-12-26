import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PROFILE_NOT_FOUND } from '@/api/profile';
import Avatar from '@/components/Avatar';
import Button from '@/components/Button';
import Card from '@/components/Card';
import ErrorText from '@/components/ErrorText';
import ListFooter from '@/components/ListFooter';
import MoreButton from '@/components/MoreButton';
import StatusText from '@/components/StatusText';
import ThemedText from '@/components/ThemedText';
import SayHiSheet from '@/components/post/SayHiSheet';
import ProfileAbout from '@/components/profile/ProfileAbout';
import UserPostItem from '@/components/profile/UserPostItem';
import { colors } from '@/constants';
import { useDwell } from '@/hooks/useDwell';
import { useEndReached } from '@/hooks/useEndReached';
import { useOptions } from '@/hooks/useOptions';
import { useInfiniteUserPosts } from '@/hooks/usePost';
import {
  useDwellOnProfile,
  useGetProfile,
  useMyProfileBrief,
  useReportProfile,
} from '@/hooks/useProfile';
import type { Profile } from '@/types/profile';
import { basedInLabel } from '@/util/citySearch';
import { confirm } from '@/util/confirm';

export default function ProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const profile = useGetProfile(id);

  if (profile.isPending) return <StatusText>Loading the profile…</StatusText>;
  if (profile.isError) {
    return profile.error.message === PROFILE_NOT_FOUND ? (
      <StatusText>This person isn&apos;t here anymore.</StatusText>
    ) : (
      <ErrorText
        message={profile.error.message}
        isRetrying={profile.isFetching}
        onRetry={() => profile.refetch()}
      />
    );
  }
  return <ProfileDetail profile={profile.data} />;
}

// who they are, what they wrote about themselves, then their posts, the newest first
function ProfileDetail({ profile }: { profile: Profile }) {
  const insets = useSafeAreaInsets();
  const posts = useInfiniteUserPosts(profile.id);
  const loaded = posts.data?.pages.flat() ?? [];
  const onEndReached = useEndReached(posts, loaded.length);

  return (
    <FlatList
      data={loaded}
      keyExtractor={({ id }) => id}
      contentContainerStyle={[
        styles.list,
        { paddingBottom: insets.bottom + 16 },
      ]}
      onEndReached={onEndReached}
      ListHeaderComponent={
        <View style={styles.header}>
          <Who profile={profile} />
          <ProfileAbout profile={profile} />
          <ThemedText accessibilityRole="header" style={styles.heading}>
            Recent posts
          </ThemedText>
        </View>
      }
      renderItem={({ item }) => <UserPostItem post={item} />}
      ListEmptyComponent={
        posts.isError ? (
          <ErrorText
            message={posts.error.message}
            isRetrying={posts.isFetching}
            onRetry={() => posts.refetch()}
          />
        ) : (
          <StatusText>
            {posts.isPending ? 'Loading posts…' : 'No posts yet.'}
          </StatusText>
        )
      }
      ListFooterComponent={
        loaded.length > 0 ? <ListFooter pages={posts} /> : null
      }
    />
  );
}

function Who({ profile: { id, name, basedIn } }: { profile: Profile }) {
  const showOptions = useOptions();
  const [sayingHi, setSayingHi] = useState(false);
  const reportProfileMutation = useReportProfile();
  const myId = useMyProfileBrief().data?.id;
  // waits for the viewer, so it never shows on their own profile for a moment
  const canSayHi = myId !== undefined && myId !== id;
  const { mutate: dwellOnProfile } = useDwellOnProfile();
  useDwell(
    canSayHi,
    useCallback(() => dwellOnProfile(id), [dwellOnProfile, id]),
  );

  const report = () =>
    confirm({
      title: 'Report this profile?',
      description:
        "We'll check it against our rules, like hate, harassment, scams or ads, and ban them if it breaks them. They aren't told who reported it.",
      confirmLabel: 'Report',
      fallbackError: "Couldn't report the profile.",
      doneMessage:
        "Thanks for telling us. We'll check it against our rules and ban them if it breaks them.",
      onConfirm: () => reportProfileMutation.mutateAsync(id),
    });

  return (
    <Card style={styles.who}>
      <Avatar name={name} size={88} />
      <View style={styles.nameLines}>
        <ThemedText accessibilityRole="header" style={styles.name}>
          {name}
        </ThemedText>
        {basedIn && (
          <View style={styles.basedIn}>
            <Ionicons name="location-outline" size={16} color={colors.MUTED} />
            <ThemedText style={styles.basedInText}>
              {basedInLabel(basedIn)}
            </ThemedText>
          </View>
        )}
      </View>
      {canSayHi && (
        <View style={styles.actions}>
          <Button
            label="Say hi"
            icon="chatbubble-outline"
            onPress={() => setSayingHi(true)}
            style={styles.sayHi}
          />
          <MoreButton
            onPress={() =>
              showOptions([
                { label: 'Report profile', danger: true, onPress: report },
              ])
            }
          />
        </View>
      )}
      <SayHiSheet
        open={sayingHi}
        onClose={() => setSayingHi(false)}
        userId={id}
        name={name}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 12,
    padding: 16,
  },
  header: {
    gap: 16,
    marginBottom: 4,
  },
  heading: {
    marginTop: 8,
    fontSize: 20,
    fontWeight: '700',
  },
  who: {
    gap: 16,
  },
  nameLines: {
    gap: 4,
  },
  name: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.9,
    lineHeight: 38,
  },
  basedIn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  basedInText: {
    fontSize: 15,
    color: colors.MUTED,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  sayHi: {
    flex: 1,
    height: 46,
  },
});
