import { StyleSheet, View } from 'react-native';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';

export const MEDIA_SIZE = 220;

// in a photo's or video's place until its file is here
export default function MediaBox({ text }: { text?: string }) {
  return (
    <View style={styles.box}>
      <ThemedText style={styles.text}>{text}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
    width: MEDIA_SIZE,
    height: MEDIA_SIZE,
    borderRadius: 14,
    backgroundColor: colors.CONTROL,
  },
  text: {
    fontSize: 14,
    color: colors.MUTED,
  },
});
