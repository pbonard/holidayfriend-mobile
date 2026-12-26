import { StyleSheet } from 'react-native';
import IconButton from '@/components/IconButton';
import { colors } from '@/constants';

// the round three dots beside a card's main button
export default function MoreButton({
  onPress,
  disabled,
}: {
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <IconButton
      icon="ellipsis-horizontal"
      label="More options"
      size={20}
      disabled={disabled}
      onPress={onPress}
      style={styles.button}
    />
  );
}

const styles = StyleSheet.create({
  button: {
    width: 46,
    height: 46,
    borderWidth: 1,
    borderColor: colors.BORDER,
    borderRadius: 23,
  },
});
