import { StyleSheet, TextInput } from 'react-native';
import { Controller, useFormContext } from 'react-hook-form';
import { colors } from '@/constants';
import type { ProfileFormValue } from '@/types/profile';

export default function AboutMeInput() {
  const { control } = useFormContext<ProfileFormValue>();
  return (
    <Controller
      name="aboutMe"
      control={control}
      render={({ field: { value, onChange, onBlur, ref } }) => (
        <TextInput
          ref={ref}
          accessibilityLabel="About me"
          keyboardAppearance="dark"
          maxLength={300}
          multiline
          placeholder="A few lines so people know who they're saying hi to."
          placeholderTextColor={colors.PLACEHOLDER}
          value={value}
          onChangeText={onChange}
          onBlur={onBlur}
          style={styles.input}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 104,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.BORDER,
    borderRadius: 12,
    backgroundColor: colors.INPUT,
    fontSize: 16,
    lineHeight: 23,
    textAlignVertical: 'top',
    color: colors.TEXT,
  },
});
