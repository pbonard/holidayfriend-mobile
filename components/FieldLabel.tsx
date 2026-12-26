import { StyleSheet } from 'react-native';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';

export default function FieldLabel({
  children,
  required = false,
}: {
  children: string;
  required?: boolean;
}) {
  return (
    <ThemedText style={styles.label}>
      {children}
      {required && <ThemedText style={styles.required}> *</ThemedText>}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 8,
    fontSize: 14,
    fontWeight: '700',
  },
  required: {
    fontSize: 14,
    color: colors.DANGER,
  },
});
