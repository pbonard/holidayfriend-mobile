import { StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Controller, useFormContext } from 'react-hook-form';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';
import type { PROMPTS } from '@/constants/prompts';
import type { ProfileFormValue } from '@/types/profile';

// a prompt with its answer under it, left empty when they'd rather not say
export default function PromptInput({
  name,
  label,
  icon,
}: (typeof PROMPTS)[number]) {
  const { control } = useFormContext<ProfileFormValue>();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, onChange, onBlur, ref } }) => (
        <View style={styles.row}>
          <Ionicons
            name={icon}
            size={22}
            color={value.trim() ? colors.LINK : colors.MUTED}
          />
          <View style={styles.field}>
            <ThemedText style={styles.label}>{label}</ThemedText>
            <TextInput
              ref={ref}
              accessibilityLabel={label}
              keyboardAppearance="dark"
              maxLength={100}
              placeholder="Add an answer"
              placeholderTextColor={colors.PLACEHOLDER}
              returnKeyType="done"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              style={styles.input}
            />
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: colors.CARD_BORDER,
  },
  field: {
    flex: 1,
  },
  label: {
    fontSize: 13,
    color: colors.MUTED,
  },
  input: {
    minHeight: 34,
    paddingVertical: 4,
    paddingHorizontal: 0,
    fontSize: 16,
    fontWeight: '600',
    color: colors.TEXT,
  },
});
