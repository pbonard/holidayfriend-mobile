import { StyleSheet } from 'react-native';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';

// what's wrong with a field, or a form that couldn't be sent. nothing while there's nothing wrong
export default function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <ThemedText accessibilityRole="alert" style={styles.error}>
      {message}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  error: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    color: colors.DANGER,
  },
});
