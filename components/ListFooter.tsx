import { ActivityIndicator, StyleSheet, View } from 'react-native';
import ErrorText from '@/components/ErrorText';
import { colors } from '@/constants';

interface Pages {
  isFetchingNextPage: boolean;
  isFetchNextPageError: boolean;
  error: Error | null;
  fetchNextPage: () => unknown;
}

// the end of a list that loads as it's scrolled: the next page on its way, or a retry when it failed
export default function ListFooter({ pages }: { pages: Pages }) {
  if (pages.isFetchingNextPage) {
    return <ActivityIndicator color={colors.MUTED} style={styles.loading} />;
  }
  if (pages.isFetchNextPageError) {
    return (
      <ErrorText
        message={pages.error?.message ?? "Couldn't load more."}
        isRetrying={false}
        onRetry={() => pages.fetchNextPage()}
      />
    );
  }
  return <View style={styles.end} />;
}

const styles = StyleSheet.create({
  loading: {
    paddingVertical: 24,
  },
  end: {
    height: 24,
  },
});
