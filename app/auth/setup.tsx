import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { setStringAsync } from 'expo-clipboard';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import Toast from 'react-native-toast-message';
import Button from '@/components/Button';
import FormScreen from '@/components/FormScreen';
import ThemedText from '@/components/ThemedText';
import AuthHeader from '@/components/auth/AuthHeader';
import OTPForm from '@/components/auth/OTPForm';
import { colors } from '@/constants';
import { useConfirmAuthenticatorSetup } from '@/hooks/useAuth';
import { emailLogin } from '@/lib/emailLogin';
import { showError } from '@/util/confirm';

// the authenticator is usually on this very phone, so opening it or copying the key come before the QR code
export default function AuthenticatorSetupScreen() {
  const isReset = useLocalSearchParams<{ reset?: string }>().reset === 'true';
  // kept while the screen is open: confirming clears it
  const [setup] = useState(emailLogin.getSetup);
  const confirmMutation = useConfirmAuthenticatorSetup();

  if (!setup) return <Redirect href="/auth" />;

  const openAuthenticator = async () => {
    try {
      await Linking.openURL(setup.otpauthUrl);
    } catch {
      showError(null, 'No authenticator app found. Install one, or use the key.');
    }
  };

  const copyKey = async () => {
    await setStringAsync(setup.secret);
    Toast.show({ type: 'success', text1: 'Key copied.' });
  };

  return (
    <FormScreen>
      <AuthHeader
        title={
          isReset ? 'Set up a new authenticator' : 'Set up your authenticator'
        }
        description="Add Holidayfriend to an authenticator app like Google Authenticator, then enter the 6-digit code it shows. We'll ask for one each time you log in."
      />
      <View style={styles.actions}>
        <Button
          label="Open authenticator app"
          icon="open-outline"
          variant="secondary"
          onPress={() => void openAuthenticator()}
        />
        <Button
          label="Copy the key"
          icon="copy-outline"
          variant="secondary"
          onPress={() => void copyKey()}
        />
      </View>
      <View style={styles.other}>
        <ThemedText style={styles.hint}>
          On another phone? Scan this with it.
        </ThemedText>
        <Image
          accessibilityLabel="QR code to add this account to an authenticator app"
          source={{ uri: `data:image/png;base64,${setup.qrCode}` }}
          style={styles.qr}
        />
        <ThemedText selectable style={styles.secret}>
          {setup.secret}
        </ThemedText>
      </View>
      <OTPForm
        submitLabel={isReset ? 'Reset' : 'Verify'}
        isPending={confirmMutation.isPending}
        error={
          confirmMutation.isError
            ? 'Incorrect code. Check the latest one in your app'
            : undefined
        }
        onSubmit={(code) =>
          confirmMutation.mutate(code, {
            onSuccess: () => {
              router.dismissAll();
              router.replace('/');
            },
          })
        }
      />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: 10,
  },
  other: {
    alignItems: 'center',
    gap: 12,
    marginVertical: 24,
  },
  hint: {
    fontSize: 14,
    color: colors.MUTED,
  },
  qr: {
    width: 168,
    height: 168,
    borderRadius: 10,
    backgroundColor: 'white',
  },
  secret: {
    fontSize: 13,
    textAlign: 'center',
    color: colors.MUTED,
  },
});
