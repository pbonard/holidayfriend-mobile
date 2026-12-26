import { StyleSheet, TextInput, View } from 'react-native';
import { Controller, useFormContext } from 'react-hook-form';
import FieldError from '@/components/FieldError';
import FieldLabel from '@/components/FieldLabel';
import { colors } from '@/constants';
import type { ProfileFormValue } from '@/types/profile';

export default function NameInput() {
  const { control } = useFormContext<ProfileFormValue>();
  return (
    <Controller
      name="name"
      control={control}
      rules={{ validate: (name) => Boolean(name.trim()) || 'Enter your name' }}
      render={({
        field: { value, onChange, onBlur, ref },
        fieldState: { error },
      }) => (
        <View>
          <FieldLabel required>Name</FieldLabel>
          <TextInput
            ref={ref}
            accessibilityLabel="Name"
            autoComplete="given-name"
            keyboardAppearance="dark"
            maxLength={30}
            placeholder="Enter your name"
            placeholderTextColor={colors.PLACEHOLDER}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            style={[styles.input, error && styles.invalid]}
          />
          <FieldError message={error?.message} />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    height: 50,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.BORDER,
    borderRadius: 12,
    backgroundColor: colors.INPUT,
    fontSize: 16,
    color: colors.TEXT,
  },
  invalid: {
    borderColor: colors.DANGER,
  },
});
