import { StyleSheet, View } from 'react-native';
import { openBrowserAsync } from 'expo-web-browser';
import { API_HOST } from '@/api/axios';
import FormScreen from '@/components/FormScreen';
import ThemedText from '@/components/ThemedText';
import AppleSignInButton from '@/components/auth/AppleSignInButton';
import EmailForm from '@/components/auth/EmailForm';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import { colors, fonts } from '@/constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  return (
    <FormScreen>
      <View style={[styles.brand, { marginTop: insets.top + 72 }]}>
        <ThemedText accessibilityRole="header" style={styles.logo}>
          Holidayfriend
        </ThemedText>
        <ThemedText style={styles.tagline}>
          For travelers who want to meet locals
        </ThemedText>
      </View>

      <View style={styles.providers}>
        <GoogleSignInButton />
        <AppleSignInButton />
      </View>

      <View style={styles.divider}>
        <View style={styles.line} />
        <ThemedText style={styles.or}>or</ThemedText>
        <View style={styles.line} />
      </View>

      <EmailForm />

      <ThemedText style={styles.terms}>
        By continuing, you agree to our{' '}
        <ThemedText
          accessibilityRole="link"
          onPress={() => openBrowserAsync(`https://${API_HOST}/terms`)}
          style={styles.link}
        >
          Terms of Service
        </ThemedText>{' '}
        and{' '}
        <ThemedText
          accessibilityRole="link"
          onPress={() => openBrowserAsync(`https://${API_HOST}/privacy`)}
          style={styles.link}
        >
          Privacy Policy
        </ThemedText>
        .
      </ThemedText>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  brand: {
    alignItems: 'center',
    gap: 12,
    marginBottom: 48,
  },
  logo: {
    fontFamily: fonts.SERIF,
    fontSize: 46,
    lineHeight: 54,
    letterSpacing: -1.2,
  },
  tagline: {
    fontFamily: fonts.SERIF_ITALIC,
    fontSize: 19,
    color: colors.MUTED,
  },
  providers: {
    gap: 12,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginVertical: 22,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: colors.CARD_BORDER,
  },
  or: {
    fontSize: 14,
    color: colors.MUTED,
  },
  terms: {
    marginTop: 24,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    color: colors.MUTED,
  },
  link: {
    fontSize: 14,
    color: colors.LINK,
  },
});
