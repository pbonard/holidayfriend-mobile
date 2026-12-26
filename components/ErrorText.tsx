import { StyleSheet, View } from 'react-native';
import Button from '@/components/Button';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';

// what failed to load, with a retry
export default function ErrorText({
  message,
  isRetrying,
  onRetry,
}: {
  message: string;
  isRetrying: boolean;
  onRetry: () => void;
}) {
  return (
    <View style={styles.error}>
      <ThemedText accessibilityRole="alert" style={styles.message}>
        {message || 'Something went wrong.'}
      </ThemedText>
      <Button
        label="Try again"
        variant="secondary"
        loading={isRetrying}
        onPress={onRetry}
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  error: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  message: {
    textAlign: 'center',
    color: colors.DANGER,
  },
  button: {
    width: 140,
    height: 44,
  },
});
