import { Redirect, router, useLocalSearchParams } from 'expo-router';
import Toast from 'react-native-toast-message';
import { useState } from 'react';
import FormScreen from '@/components/FormScreen';
import AuthHeader from '@/components/auth/AuthHeader';
import OTPForm from '@/components/auth/OTPForm';
import TextLinkRow from '@/components/auth/TextLinkRow';
import { useResendEmailOTP, useVerifyEmailOTP } from '@/hooks/useAuth';
import { emailLogin } from '@/lib/emailLogin';

// the code mailed to prove an email: signing up, or with ?reset=true setting up a new authenticator
export default function EmailCodeScreen() {
  const isReset = useLocalSearchParams<{ reset?: string }>().reset === 'true';
  const [canVerify] = useState(() => emailLogin.getVerificationId() !== null);
  const verifyMutation = useVerifyEmailOTP();
  const resendMutation = useResendEmailOTP(isReset);

  if (!canVerify) return <Redirect href="/auth" />;

  return (
    <FormScreen>
      <AuthHeader
        title="Enter the 6-digit code"
        description="We sent it to your email."
      />
      <OTPForm
        submitLabel="Verify"
        isPending={verifyMutation.isPending}
        error={
          verifyMutation.isError
            ? 'That code is incorrect or has expired'
            : undefined
        }
        onSubmit={(otp) =>
          verifyMutation.mutate(otp, {
            onSuccess: () =>
              router.replace({
                pathname: '/auth/setup',
                params: isReset ? { reset: 'true' } : {},
              }),
          })
        }
      />
      <TextLinkRow
        text="Didn't get it, not in spam either?"
        action="Resend code"
        disabled={resendMutation.isPending}
        error={resendMutation.error?.message}
        onPress={() =>
          resendMutation.mutate(undefined, {
            onSuccess: () => {
              verifyMutation.reset();
              Toast.show({ type: 'success', text1: 'We sent a new code.' });
            },
          })
        }
      />
    </FormScreen>
  );
}
