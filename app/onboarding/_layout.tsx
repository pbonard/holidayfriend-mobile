import { StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { FormProvider, useForm } from 'react-hook-form';
import ErrorText from '@/components/ErrorText';
import StatusText from '@/components/StatusText';
import { colors } from '@/constants';
import { useMyProfileForm } from '@/hooks/useProfile';
import type { ProfileFormValue } from '@/types/profile';

const EMPTY: ProfileFormValue = {
  name: '',
  basedInCountry: '',
  basedInCity: '',
  aboutMe: '',
  grewUpIn: '',
  languages: '',
  dreamDestination: '',
  obsession: '',
  localSpot: '',
  bestTrip: '',
  birthDecade: '',
  funFact: '',
  showBasedIn: 'city',
};

// setting up a profile, and changing it later: saving replaces all of it, so the form starts from what's there
export default function OnboardingLayout() {
  const profile = useMyProfileForm();
  if (profile.isSuccess) {
    return <ProfileFormStack defaultValues={profile.data ?? EMPTY} />;
  }
  return (
    <View style={styles.status}>
      {profile.isError ? (
        <ErrorText
          message={profile.error.message}
          isRetrying={profile.isFetching}
          onRetry={() => profile.refetch()}
        />
      ) : (
        <StatusText>Loading…</StatusText>
      )}
    </View>
  );
}

// both steps are one form, which outlives going back and forth between them
function ProfileFormStack({
  defaultValues,
}: {
  defaultValues: ProfileFormValue;
}) {
  const form = useForm<ProfileFormValue>({ defaultValues });
  return (
    <FormProvider {...form}>
      <Stack
        screenOptions={{
          headerBackButtonDisplayMode: 'minimal',
          headerShadowVisible: false,
          headerTintColor: colors.TEXT,
          headerTitleStyle: { fontSize: 15 },
          headerStyle: { backgroundColor: colors.PAGE },
          contentStyle: { backgroundColor: colors.PAGE },
        }}
      >
        <Stack.Screen name="profile" options={{ title: 'Step 1 of 2' }} />
        <Stack.Screen name="about" options={{ title: 'Step 2 of 2' }} />
      </Stack>
    </FormProvider>
  );
}

const styles = StyleSheet.create({
  status: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: colors.PAGE,
  },
});
