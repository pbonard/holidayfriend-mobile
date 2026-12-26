import { useState } from 'react';
import { Redirect, router } from 'expo-router';
import FormScreen from '@/components/FormScreen';
import AuthHeader from '@/components/auth/AuthHeader';
import OTPForm from '@/components/auth/OTPForm';
import TextLinkRow from '@/components/auth/TextLinkRow';
import {
  useLoginWithAuthenticator,
  useStartAuthenticatorReset,
} from '@/hooks/useAuth';
import { emailLogin } from '@/lib/emailLogin';

export default function AuthenticatorLoginScreen() {
  const [hasEmail] = useState(() => emailLogin.getEmail() !== null);
  const loginMutation = useLoginWithAuthenticator();
  const resetMutation = useStartAuthenticatorReset();

  if (!hasEmail) return <Redirect href="/auth" />;

  return (
    <FormScreen>
      <AuthHeader
        title="Enter your code"
        description="Open your authenticator app and enter the 6-digit code it shows."
      />
      <OTPForm
        submitLabel="Log in"
        isPending={loginMutation.isPending}
        error={loginMutation.error?.message}
        onSubmit={(code) =>
          loginMutation.mutate(code, {
            onSuccess: () => {
              router.dismissAll();
              router.replace('/');
            },
          })
        }
      />
      <TextLinkRow
        text="Lost your authenticator?"
        action="Reset it"
        disabled={resetMutation.isPending}
        error={resetMutation.error?.message}
        onPress={() =>
          resetMutation.mutate(undefined, {
            onSuccess: () =>
              router.push({
                pathname: '/auth/code',
                params: { reset: 'true' },
              }),
          })
        }
      />
    </FormScreen>
  );
}
