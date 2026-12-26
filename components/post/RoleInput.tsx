import { Pressable, StyleSheet, View } from 'react-native';
import { Controller, useFormContext } from 'react-hook-form';
import FieldLabel from '@/components/FieldLabel';
import ThemedText from '@/components/ThemedText';
import { colors, ROLE_LABELS } from '@/constants';
import type { PostFormValue } from '@/types/post';

const ROLES = ['local', 'traveler'] as const;

export default function RoleInput() {
  const { control } = useFormContext<PostFormValue>();
  return (
    <Controller
      name="role"
      control={control}
      render={({ field: { value, onChange } }) => (
        <View accessibilityRole="radiogroup">
          <FieldLabel>I&apos;m posting as a</FieldLabel>
          <View style={styles.roles}>
            {ROLES.map((role) => (
              <Pressable
                key={role}
                accessibilityRole="radio"
                accessibilityState={{ checked: role === value }}
                onPress={() => onChange(role)}
                style={[styles.role, role === value && styles.selected]}
              >
                <ThemedText style={styles.label}>
                  {ROLE_LABELS[role]}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  roles: {
    flexDirection: 'row',
    gap: 10,
  },
  role: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderWidth: 1,
    borderColor: colors.BORDER,
    borderRadius: 10,
  },
  selected: {
    borderColor: colors.ACCENT,
    backgroundColor: colors.ACCENT,
  },
  label: {
    fontWeight: '700',
  },
});
