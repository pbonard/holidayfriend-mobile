import { Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import Card from '@/components/Card';
import ThemedText from '@/components/ThemedText';
import { colors, ROLE_LABELS } from '@/constants';
import type { UserPostItem as UserPost } from '@/types/post';

// a post on its author's profile, opening its page from its first city
export default function UserPostItem({ post }: { post: UserPost }) {
  const cities = post.places.map(({ city }) => city).join(', ');
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={post.title}
      onPress={() =>
        router.push({
          pathname: '/post/[id]',
          params: { id: post.id, ...post.places[0] },
        })
      }
    >
      {({ pressed }) => (
        <Card style={[styles.card, pressed && styles.pressed]}>
          <ThemedText style={styles.title}>{post.title}</ThemedText>
          <ThemedText style={styles.meta}>
            {[ROLE_LABELS[post.role], cities].filter(Boolean).join(' · ')}
          </ThemedText>
          <ThemedText numberOfLines={2} style={styles.body}>
            {post.body}
          </ThemedText>
        </Card>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 4,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  pressed: {
    borderColor: colors.BORDER,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 23,
  },
  meta: {
    fontSize: 14,
    color: colors.MUTED,
  },
  body: {
    marginTop: 4,
    fontSize: 15,
    lineHeight: 22,
    color: colors.MUTED,
  },
});
