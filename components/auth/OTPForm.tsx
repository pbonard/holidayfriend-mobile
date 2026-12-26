import { useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Button from '@/components/Button';
import FieldError from '@/components/FieldError';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';

const LENGTH = 6;

// six boxes under one field that nobody sees, so pasting and the phone's own code suggestion fill them all. the last
// digit submits
export default function OTPForm({
  submitLabel,
  isPending,
  error,
  onSubmit,
}: {
  submitLabel: string;
  isPending: boolean;
  error?: string;
  onSubmit: (code: string) => void;
}) {
  const inputRef = useRef<TextInput>(null);
  const [code, setCode] = useState('');
  const [focused, setFocused] = useState(false);
  const [incomplete, setIncomplete] = useState(false);
  const activeIndex = Math.min(code.length, LENGTH - 1);
  const message = incomplete ? 'Enter the 6-digit code' : error;

  const submit = (value: string) => {
    if (isPending) return;
    if (value.length < LENGTH) {
      setIncomplete(true);
      return;
    }
    onSubmit(value);
  };

  const change = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, LENGTH);
    setCode(digits);
    setIncomplete(false);
    if (digits.length === LENGTH && digits !== code) submit(digits);
  };

  return (
    <View style={styles.form}>
      <View>
        <View style={styles.boxes}>
          {Array.from({ length: LENGTH }, (_, index) => (
            <View
              key={index}
              style={[
                styles.box,
                message ? styles.invalid : null,
                focused && index === activeIndex && styles.active,
              ]}
            >
              <ThemedText style={styles.digit}>{code[index] ?? ''}</ThemedText>
            </View>
          ))}
          <TextInput
            ref={inputRef}
            accessibilityLabel="6-digit code"
            autoComplete="one-time-code"
            autoFocus
            caretHidden
            inputMode="numeric"
            keyboardAppearance="dark"
            textContentType="oneTimeCode"
            value={code}
            onChangeText={change}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onSubmitEditing={() => submit(code)}
            style={styles.input}
          />
        </View>
        <FieldError message={message} />
      </View>
      <Button
        label={submitLabel}
        loading={isPending}
        onPress={() => submit(code)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 20,
  },
  boxes: {
    flexDirection: 'row',
    gap: 8,
  },
  box: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 58,
    borderWidth: 1,
    borderColor: colors.BORDER,
    borderRadius: 10,
    backgroundColor: colors.CONTROL,
  },
  active: {
    borderColor: colors.LINK,
  },
  invalid: {
    borderColor: colors.DANGER,
  },
  digit: {
    fontSize: 24,
    fontWeight: '700',
  },
  input: {
    ...StyleSheet.absoluteFill,
    color: 'transparent',
    // nearly unseen, not quite: a field with no opacity doesn't take touches on ios
    opacity: 0.02,
  },
});
