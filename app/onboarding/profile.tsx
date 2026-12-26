import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useFormContext } from 'react-hook-form';
import Button from '@/components/Button';
import FormScreen from '@/components/FormScreen';
import HeaderClose from '@/components/HeaderClose';
import AuthHeader from '@/components/auth/AuthHeader';
import BasedInInput from '@/components/onboarding/BasedInInput';
import NameInput from '@/components/onboarding/NameInput';
import ShowBasedInInput from '@/components/onboarding/ShowBasedInInput';
import type { ProfileFormValue } from '@/types/profile';

export default function ProfileStepScreen() {
  const { handleSubmit } = useFormContext<ProfileFormValue>();
  return (
    <FormScreen>
      <HeaderClose />
      <AuthHeader
        title="Your profile"
        description="Tell us a little about yourself."
      />
      <View style={styles.fields}>
        <NameInput />
        <BasedInInput />
        <ShowBasedInInput />
      </View>
      <Button
        label="Next"
        onPress={() =>
          void handleSubmit(() => router.push('/onboarding/about'))()
        }
      />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  fields: {
    gap: 24,
    marginBottom: 32,
  },
});
