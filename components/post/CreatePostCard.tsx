import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import Button from '@/components/Button';
import Card from '@/components/Card';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';

export default function CreatePostCard({ city }: { city: string }) {
  return (
    <Card style={styles.card}>
      <ThemedText style={styles.title}>Heading to {city}?</ThemedText>
      <ThemedText style={styles.text}>
        Post what you&apos;re up for so locals and other travelers can find you.
      </ThemedText>
      <Button
        label="Create a post"
        onPress={() => router.push('/post/create')}
        style={styles.button}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 8,
    borderColor: colors.CREATE_CARD_BORDER,
    backgroundColor: colors.CREATE_CARD,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
  },
  text: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.MUTED,
  },
  button: {
    height: 46,
    marginTop: 8,
  },
});
