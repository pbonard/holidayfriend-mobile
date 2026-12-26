import { StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import Button from '@/components/Button';
import FieldError from '@/components/FieldError';
import { colors } from '@/constants';
import { useStartEmailLogin } from '@/hooks/useAuth';

interface FormValue {
  email: string;
}

const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

// an email that's new gets a code, one that isn't is asked for its authenticator's
export default function EmailForm() {
  const { control, handleSubmit, setError } = useForm<FormValue>({
    defaultValues: { email: '' },
  });
  const startEmailLoginMutation = useStartEmailLogin();

  const submit = handleSubmit(({ email }) =>
    startEmailLoginMutation.mutate(email, {
      onSuccess: ({ isSignup }) =>
        router.push(isSignup ? '/auth/code' : '/auth/authenticator'),
      onError: ({ message }) => setError('email', { message }),
    }),
  );

  return (
    <View style={styles.form}>
      <Controller
        name="email"
        control={control}
        rules={{
          validate: (email) => {
            if (!email.trim()) return 'Enter your email';
            return (
              EMAIL_PATTERN.test(email.trim()) || 'Enter a valid email address'
            );
          },
        }}
        render={({
          field: { value, onChange, onBlur, ref },
          fieldState: { error },
        }) => (
          <View>
            <TextInput
              ref={ref}
              accessibilityLabel="Email"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              inputMode="email"
              keyboardAppearance="dark"
              placeholder="Enter your email"
              placeholderTextColor={colors.PLACEHOLDER}
              returnKeyType="next"
              textContentType="emailAddress"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              onSubmitEditing={() => void submit()}
              style={[styles.input, error && styles.invalid]}
            />
            <FieldError message={error?.message} />
          </View>
        )}
      />
      <Button
        label="Continue with email"
        loading={startEmailLoginMutation.isPending}
        onPress={() => void submit()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 12,
  },
  input: {
    height: 52,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.BORDER,
    borderRadius: 10,
    backgroundColor: colors.CONTROL,
    fontSize: 16,
    color: colors.TEXT,
  },
  invalid: {
    borderColor: colors.DANGER,
  },
});
