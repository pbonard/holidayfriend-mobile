import { Platform, StyleSheet } from 'react-native';
import {
  AppleAuthenticationButton,
  AppleAuthenticationButtonStyle,
  AppleAuthenticationButtonType,
} from 'expo-apple-authentication';
import { router } from 'expo-router';
import { useSignInWithApple } from '@/hooks/useAuth';
import { showError } from '@/util/confirm';

// off until the server accepts tokens made for this app's bundle id, see README.md
const ENABLED =
  Platform.OS === 'ios' && process.env.EXPO_PUBLIC_APPLE_SIGN_IN === 'true';

export default function AppleSignInButton() {
  const signInMutation = useSignInWithApple();
  if (!ENABLED) return null;
  return (
    <AppleAuthenticationButton
      buttonType={AppleAuthenticationButtonType.CONTINUE}
      buttonStyle={AppleAuthenticationButtonStyle.WHITE}
      cornerRadius={10}
      style={styles.button}
      onPress={() => {
        if (signInMutation.isPending) return;
        signInMutation.mutate(undefined, {
          onSuccess: (loggedIn) => {
            if (loggedIn) router.replace('/');
          },
          onError: (error) => showError(error, "Couldn't sign in with Apple."),
        });
      }}
    />
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
  },
});
