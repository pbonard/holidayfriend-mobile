import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { NotLoggedInError } from '@/api/axios';
import ErrorText from '@/components/ErrorText';
import { colors } from '@/constants';
import { useProfileStatus } from '@/hooks/useProfile';
import { startSession } from '@/lib/session';

// where someone goes when the app opens, or once they log in: explore, their profile's setup when they have none yet,
// or the login screen (the query client sends them there)
export default function InitScreen() {
  const profile = useProfileStatus();
  const hasProfile = profile.data?.hasProfile;

  useEffect(() => {
    if (hasProfile) {
      startSession();
      router.replace('/explore');
    } else if (hasProfile === false) {
      router.replace('/onboarding/profile');
    }
  }, [hasProfile]);

  return (
    <View style={styles.screen}>
      {profile.isError && !(profile.error instanceof NotLoggedInError) ? (
        <ErrorText
          message="Couldn't load your account."
          isRetrying={profile.isFetching}
          onRetry={() => profile.refetch()}
        />
      ) : (
        <ActivityIndicator color={colors.MUTED} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: colors.PAGE,
  },
});
