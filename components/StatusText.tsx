import { StyleSheet } from 'react-native';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';

// loading, or nothing to show
export default function StatusText({ children }: { children: string }) {
  return (
    <ThemedText accessibilityLiveRegion="polite" style={styles.status}>
      {children}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  status: {
    paddingVertical: 32,
    paddingHorizontal: 16,
    lineHeight: 23,
    textAlign: 'center',
    color: colors.MUTED,
  },
});
