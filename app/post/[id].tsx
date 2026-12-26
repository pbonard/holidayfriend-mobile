import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '@/components/Button';
import Card from '@/components/Card';
import ErrorText from '@/components/ErrorText';
import PersonHeader from '@/components/PersonHeader';
import StatusText from '@/components/StatusText';
import ThemedText from '@/components/ThemedText';
import MoreButton from '@/components/MoreButton';
import PostCities from '@/components/post/PostCities';
import PostMeta from '@/components/post/PostMeta';
import RelatedPostList from '@/components/post/RelatedPostList';
import SayHiSheet from '@/components/post/SayHiSheet';
import { useDwell } from '@/hooks/useDwell';
import { useDwellOnPost, useGetPostDetail } from '@/hooks/usePost';
import { usePostOptions } from '@/hooks/usePostOptions';
import type { Place, PostDetail } from '@/types/post';
import { placeFromParams } from '@/util/citySearch';

const POST_NOT_FOUND = 'Post not found';

export default function PostScreen() {
  const params = useLocalSearchParams<{
    id: string;
    country?: string;
    city?: string;
  }>();
  const insets = useSafeAreaInsets();
  const post = useGetPostDetail(params.id);

  if (post.isPending) return <StatusText>Loading the post…</StatusText>;
  if (post.isError) {
    return post.error.message === POST_NOT_FOUND ? (
      <StatusText>This post isn&apos;t here anymore.</StatusText>
    ) : (
      <ErrorText
        message={post.error.message}
        isRetrying={post.isFetching}
        onRetry={() => post.refetch()}
      />
    );
  }

  // the city it was found in, its first one otherwise
  const place = placeFromParams(params) ?? post.data.places[0];
  return (
    <ScrollView
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + 24 },
      ]}
    >
      <Detail post={post.data} place={place} />
      {place && <RelatedPostList postId={post.data.id} place={place} />}
    </ScrollView>
  );
}

function Detail({ post, place }: { post: PostDetail; place?: Place }) {
  const [sayingHi, setSayingHi] = useState(false);
  const options = usePostOptions(post, {
    canHide: false,
    onDeleted: () => router.back(),
  });
  const { mutate: dwellOnPost } = useDwellOnPost();
  const canSayHi = options.isReady && !options.isMine;
  useDwell(
    canSayHi,
    useCallback(() => dwellOnPost(post.id), [dwellOnPost, post.id]),
  );

  return (
    <Card style={styles.card}>
      <PersonHeader userId={post.authorId} name={post.authorName} large>
        <PostMeta post={post} detail />
      </PersonHeader>
      <ThemedText accessibilityRole="header" selectable style={styles.title}>
        {post.title}
      </ThemedText>
      <ThemedText selectable style={styles.body}>
        {post.body}
      </ThemedText>
      {place && <PostCities post={post} place={place} all />}
      {options.isReady && (
        <View style={styles.actions}>
          {canSayHi && (
            <Button
              label="Say hi"
              icon="chatbubble-outline"
              onPress={() => setSayingHi(true)}
              style={styles.sayHi}
            />
          )}
          <MoreButton onPress={options.show} />
        </View>
      )}
      <SayHiSheet
        open={sayingHi}
        onClose={() => setSayingHi(false)}
        userId={post.authorId}
        name={post.authorName}
        postId={post.id}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 28,
    padding: 16,
  },
  card: {
    gap: 16,
  },
  title: {
    fontSize: 27,
    fontWeight: '700',
    letterSpacing: -0.7,
    lineHeight: 33,
  },
  body: {
    lineHeight: 26,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  sayHi: {
    flex: 1,
    height: 46,
  },
});
