import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Card from '@/components/Card';
import IconButton from '@/components/IconButton';
import PersonHeader from '@/components/PersonHeader';
import ThemedText from '@/components/ThemedText';
import PostCities from '@/components/post/PostCities';
import PostMeta from '@/components/post/PostMeta';
import { usePostOptions } from '@/hooks/usePostOptions';
import { colors } from '@/constants';
import type { Place, PostFeedItem } from '@/types/post';
import { samePlace } from '@/util/citySearch';

interface PostCardProps {
  post: PostFeedItem;
  // the city it's seen from
  place: Place;
}

// a post in a city's feed, or among a post's related ones: the start of it, opening its page
export default function PostCard({ post, place }: PostCardProps) {
  const options = usePostOptions(post, { canHide: true });
  // one from elsewhere (a recommendation) opens from its own city
  const from = post.places.some((city) => samePlace(city, place))
    ? place
    : (post.places[0] ?? place);

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={post.title}
      onPress={() =>
        router.push({
          pathname: '/post/[id]',
          params: { id: post.id, ...from },
        })
      }
    >
      {({ pressed }) => (
        <Card style={[styles.card, pressed && styles.pressed]}>
          <View style={styles.header}>
            <PersonHeader
              userId={post.authorId}
              name={post.authorName}
              style={styles.person}
            >
              <PostMeta post={post} />
            </PersonHeader>
            {options.isReady && (
              <IconButton
                icon="ellipsis-vertical"
                label="More options"
                size={18}
                color={colors.MUTED}
                onPress={options.show}
                style={styles.more}
              />
            )}
          </View>
          <ThemedText style={styles.title}>{post.title}</ThemedText>
          <ThemedText numberOfLines={3} style={styles.body}>
            {post.body}
          </ThemedText>
          <PostCities post={post} place={place} />
        </Card>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
  },
  pressed: {
    borderColor: colors.BORDER,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  person: {
    flex: 1,
  },
  more: {
    marginTop: -6,
    marginRight: -12,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.2,
    lineHeight: 25,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.MUTED,
  },
});
