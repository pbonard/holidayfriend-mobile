import { StyleSheet, View } from 'react-native';
import FieldError from '@/components/FieldError';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';

// a question under a form with what to do about it
export default function TextLinkRow({
  text,
  action,
  disabled,
  error,
  onPress,
}: {
  text: string;
  action: string;
  disabled: boolean;
  error?: string;
  onPress: () => void;
}) {
  return (
    <View style={styles.row}>
      <ThemedText style={styles.text}>
        {text}{' '}
        <ThemedText
          accessibilityRole="button"
          disabled={disabled}
          onPress={onPress}
          style={[styles.action, disabled && styles.disabled]}
        >
          {action}
        </ThemedText>
      </ThemedText>
      <FieldError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    marginTop: 24,
  },
  text: {
    fontSize: 15,
    lineHeight: 23,
    color: colors.MUTED,
  },
  action: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.LINK,
  },
  disabled: {
    opacity: 0.6,
  },
});
