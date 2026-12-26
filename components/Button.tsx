import type { ComponentProps } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  icon?: ComponentProps<typeof Ionicons>['name'];
  disabled?: boolean;
  // on its way: a spinner in place of the label, and it can't be pressed again
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}

export default function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  loading = false,
  style,
}: ButtonProps) {
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' ? styles.primary : styles.secondary,
        pressed &&
          (variant === 'primary'
            ? styles.primaryPressed
            : styles.secondaryPressed),
        inactive && styles.inactive,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.TEXT} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={18} color={colors.TEXT} />}
          <Text style={styles.label}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  primary: {
    backgroundColor: colors.ACCENT,
  },
  primaryPressed: {
    backgroundColor: colors.ACCENT_PRESSED,
  },
  secondary: {
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.CONTROL,
  },
  secondaryPressed: {
    borderColor: colors.MUTED,
  },
  inactive: {
    opacity: 0.6,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.TEXT,
  },
});
