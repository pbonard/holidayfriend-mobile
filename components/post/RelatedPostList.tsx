import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import ThemedText from '@/components/ThemedText';
import PostCard from '@/components/post/PostCard';
import { useGetRelatedPosts } from '@/hooks/usePost';
import type { Place } from '@/types/post';

// the posts most like the one above, side by side. nothing while there are none
export default function RelatedPostList({
  postId,
  place,
}: {
  postId: string;
  place: Place;
}) {
  const { width } = useWindowDimensions();
  const related = useGetRelatedPosts(postId, place).data ?? [];
  if (related.length === 0) return null;

  return (
    <View style={styles.section}>
      <ThemedText accessibilityRole="header" style={styles.heading}>
        Related posts
      </ThemedText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scroller}
        contentContainerStyle={styles.row}
      >
        {related.map((post) => (
          // the next one peeks in at the edge
          <View key={post.id} style={{ width: Math.min(width * 0.82, 360) }}>
            <PostCard post={post} place={place} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 14,
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
  },
  // to the edges of the screen, out of its padding
  scroller: {
    marginHorizontal: -16,
  },
  row: {
    gap: 12,
    paddingHorizontal: 16,
  },
});
