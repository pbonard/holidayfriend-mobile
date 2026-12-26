import { StyleSheet, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { useFormContext } from 'react-hook-form';
import Button from '@/components/Button';
import FieldError from '@/components/FieldError';
import FormScreen from '@/components/FormScreen';
import AuthHeader from '@/components/auth/AuthHeader';
import AboutMeInput from '@/components/onboarding/AboutMeInput';
import PromptInput from '@/components/onboarding/PromptInput';
import { PROMPTS } from '@/constants/prompts';
import { useSaveProfile } from '@/hooks/useProfile';
import { useSessionActive } from '@/lib/session';
import type { ProfileFormValue } from '@/types/profile';

export default function AboutStepScreen() {
  const { getValues } = useFormContext<ProfileFormValue>();
  const saveProfileMutation = useSaveProfile();
  // someone with a profile already is changing it, from the account tab
  const isEditing = useSessionActive();

  const { name, basedInCity } = getValues();
  if (!name.trim() || !basedInCity) {
    return <Redirect href="/onboarding/profile" />;
  }

  const save = () => {
    const { name, aboutMe, ...profile } = getValues();
    saveProfileMutation.mutate(
      { ...profile, name: name.trim(), aboutMe: aboutMe.trim() },
      {
        onSuccess: () =>
          isEditing ? router.dismissTo('/account') : router.replace('/'),
      },
    );
  };

  return (
    <FormScreen>
      <AuthHeader
        title="About you"
        description="One of these may give people something to say hi about."
      />
      <AboutMeInput />
      <View style={styles.prompts}>
        {PROMPTS.map((prompt) => (
          <PromptInput key={prompt.name} {...prompt} />
        ))}
      </View>
      <Button
        label={isEditing ? 'Save' : 'Done'}
        loading={saveProfileMutation.isPending}
        onPress={save}
      />
      <FieldError message={saveProfileMutation.error?.message} />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  prompts: {
    marginTop: 12,
    marginBottom: 28,
  },
});
