import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast, { type ToastConfig } from 'react-native-toast-message';
import { Ionicons } from '@expo/vector-icons';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';

function Message({ text, failed }: { text?: string; failed: boolean }) {
  return (
    <View accessibilityRole="alert" style={styles.toast}>
      <Ionicons
        name={failed ? 'alert-circle-outline' : 'checkmark-circle-outline'}
        size={22}
        color={failed ? colors.DANGER : colors.LINK}
      />
      <ThemedText style={styles.text}>{text}</ThemedText>
    </View>
  );
}

const config: ToastConfig = {
  success: ({ text1 }) => <Message text={text1} failed={false} />,
  error: ({ text1 }) => <Message text={text1} failed />,
};

// a line at the top of the screen saying how something went, whole however long
export default function AppToast() {
  const insets = useSafeAreaInsets();
  return <Toast config={config} topOffset={insets.top + 8} />;
}

const styles = StyleSheet.create({
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.BORDER,
    borderRadius: 14,
    backgroundColor: colors.SURFACE,
  },
  text: {
    flexShrink: 1,
    fontSize: 15,
    lineHeight: 21,
  },
});
