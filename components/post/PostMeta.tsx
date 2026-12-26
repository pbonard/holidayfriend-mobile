import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ThemedText from '@/components/ThemedText';
import { colors, ROLE_LABELS } from '@/constants';
import { useMyProfileBrief } from '@/hooks/useProfile';
import type { PostFeedItem } from '@/types/post';
import { basedInLabel, countryName } from '@/util/citySearch';

// the line under a post's author: their role, and a traveler from the viewer's home stands out, "Traveler · Based in
// Kyoto". on the post's page, where anyone else is based in too
export default function PostMeta({
  post,
  detail = false,
}: {
  post: PostFeedItem;
  detail?: boolean;
}) {
  const me = useMyProfileBrief().data;
  const author = post.authorBasedIn;
  const fromHome =
    author &&
    me &&
    me.id !== post.authorId &&
    post.role === 'traveler' &&
    author.country === me.basedInCountry
      ? `Based in ${author.city === me.basedInCity ? author.city : countryName(author.country)}`
      : null;
  const basedIn =
    detail && author
      ? `${post.role === 'traveler' ? 'from ' : ''}${basedInLabel(author)}`
      : null;

  return (
    <View style={styles.line}>
      <ThemedText style={styles.text}>
        {ROLE_LABELS[post.role]}
        {(fromHome || basedIn) && ' ·'}
      </ThemedText>
      {fromHome ? (
        <View style={styles.home}>
          <Ionicons name="home-outline" size={13} color={colors.LINK} />
          <ThemedText style={styles.homeText}>{fromHome}</ThemedText>
        </View>
      ) : (
        basedIn && <ThemedText style={styles.text}>{basedIn}</ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 5,
  },
  text: {
    fontSize: 14,
    color: colors.MUTED,
  },
  home: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  homeText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.LINK,
  },
});
