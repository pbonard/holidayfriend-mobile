import { StyleSheet, Text, type TextProps } from 'react-native';
import { colors } from '@/constants';

// text in the app's color, everything's dark here
export default function ThemedText({ style, ...props }: TextProps) {
  return <Text style={[styles.text, style]} {...props} />;
}

const styles = StyleSheet.create({
  text: {
    fontSize: 16,
    color: colors.TEXT,
  },
});
