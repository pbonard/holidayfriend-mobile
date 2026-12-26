import { router } from 'expo-router';
import Button from '@/components/Button';
import { useSignInWithGoogle } from '@/hooks/useAuth';
import { showError } from '@/util/confirm';

export default function GoogleSignInButton() {
  const signInMutation = useSignInWithGoogle();
  return (
    <Button
      label="Continue with Google"
      icon="logo-google"
      variant="secondary"
      loading={signInMutation.isPending}
      onPress={() =>
        signInMutation.mutate(undefined, {
          onSuccess: (loggedIn) => {
            if (loggedIn) router.replace('/');
          },
          onError: (error) =>
            showError(error, "Couldn't sign in with Google."),
        })
      }
    />
  );
}
