import { StyleSheet, View, type ViewProps } from 'react-native';
import { colors } from '@/constants';

export default function Card({ style, ...props }: ViewProps) {
  return <View style={[styles.card, style]} {...props} />;
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    borderWidth: 1,
    borderColor: colors.CARD_BORDER,
    borderRadius: 16,
    backgroundColor: colors.CARD,
  },
});
