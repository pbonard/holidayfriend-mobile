import { StyleSheet, View } from 'react-native';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';

export default function AuthHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <View style={styles.header}>
      <ThemedText accessibilityRole="header" style={styles.title}>
        {title}
      </ThemedText>
      <ThemedText style={styles.description}>{description}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 8,
    marginBottom: 28,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.8,
    lineHeight: 36,
  },
  description: {
    lineHeight: 24,
    color: colors.MUTED,
  },
});
