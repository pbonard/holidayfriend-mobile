import {
  AppleAuthenticationScope,
  signInAsync,
} from 'expo-apple-authentication';
import { randomUUID } from 'expo-crypto';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { useMutation } from '@tanstack/react-query';
import {
  confirmAuthenticatorSetup,
  deleteAccount,
  loginWithAuthenticator,
  logout,
  signInWithApple,
  signInWithGoogle,
  startAuthenticatorReset,
  startEmailLogin,
  verifyEmailOTP,
} from '@/api/auth';
import { clearAccessToken, setAccessToken } from '@/api/axios';
import queryClient from '@/api/queryClient';
import { START_OVER } from '@/constants';
import { clearDrafts } from '@/db/chatDraft';
import { clearLastExplored } from '@/db/lastExplored';
import { clearMedia } from '@/db/media';
import { clearChats } from '@/db/message';
import { forgetPending } from '@/db/pending';
import { emailLogin } from '@/lib/emailLogin';
import { endSession } from '@/lib/session';
import { unregisterForPush } from '@/lib/notification';

const CANCELLED = new Set([
  // google's on ios and android, and apple's
  '-5',
  '12501',
  'SIGN_IN_CANCELLED',
  'ERR_REQUEST_CANCELED',
]);

// closing the provider's sheet isn't an error: null, and nothing happens
async function unlessCancelled<T>(signIn: () => Promise<T>): Promise<T | null> {
  try {
    return await signIn();
  } catch (error) {
    const code = (error as { code?: unknown } | null)?.code;
    if (CANCELLED.has(String(code))) return null;
    throw error;
  }
}

// logged in: nothing cached while logged out is shown
async function onLoggedIn(accessToken: string) {
  await setAccessToken(accessToken);
  queryClient.clear();
  emailLogin.clear();
}

// both resolve to whether they're logged in, false when they closed the provider's sheet
export function useSignInWithGoogle() {
  return useMutation({
    mutationFn: async () => {
      const user = await unlessCancelled(async () => {
        await GoogleSignin.hasPlayServices();
        return GoogleSignin.signIn();
      });
      if (!user) return false;
      if (!user.idToken) throw new Error("Couldn't sign in with Google.");
      const { accessToken } = await signInWithGoogle(user.idToken);
      await onLoggedIn(accessToken);
      return true;
    },
  });
}

export function useSignInWithApple() {
  return useMutation({
    mutationFn: async () => {
      const credential = await unlessCancelled(() =>
        signInAsync({
          requestedScopes: [AppleAuthenticationScope.EMAIL],
          nonce: randomUUID(),
        }),
      );
      if (!credential) return false;
      if (!credential.identityToken) {
        throw new Error("Couldn't sign in with Apple.");
      }
      const { accessToken } = await signInWithApple(credential.identityToken);
      await onLoggedIn(accessToken);
      return true;
    },
  });
}

export function useStartEmailLogin() {
  return useMutation({
    mutationFn: (email: string) => startEmailLogin(email.trim()),
    onSuccess: (data, email) =>
      emailLogin.start(email.trim(), data.verificationId),
  });
}

function emailOrThrow() {
  const email = emailLogin.getEmail();
  if (!email) throw new Error(START_OVER);
  return email;
}

export function useStartAuthenticatorReset() {
  return useMutation({
    mutationFn: async () => {
      try {
        return await startAuthenticatorReset(emailOrThrow());
      } catch (error) {
        // coming back within the cooldown, the code already mailed still works
        const verificationId = emailLogin.getVerificationId();
        if (!verificationId) throw error;
        return { verificationId };
      }
    },
    onSuccess: (data) => emailLogin.setVerificationId(data.verificationId),
  });
}

export function useResendEmailOTP(isReset: boolean) {
  return useMutation({
    mutationFn: async () => {
      const { verificationId } = await (isReset
        ? startAuthenticatorReset(emailOrThrow())
        : startEmailLogin(emailOrThrow()));
      if (verificationId) emailLogin.setVerificationId(verificationId);
    },
  });
}

export function useVerifyEmailOTP() {
  return useMutation({
    mutationFn: async (otp: string) => {
      const verificationId = emailLogin.getVerificationId();
      if (!verificationId) throw new Error(START_OVER);
      return verifyEmailOTP({ verificationId, otp });
    },
    onSuccess: (data) => emailLogin.setSetup(data),
  });
}

export function useConfirmAuthenticatorSetup() {
  return useMutation({
    mutationFn: async (code: string) => {
      const setup = emailLogin.getSetup();
      if (!setup) throw new Error(START_OVER);
      return confirmAuthenticatorSetup({ setupToken: setup.setupToken, code });
    },
    onSuccess: ({ accessToken }) => onLoggedIn(accessToken),
  });
}

export function useLoginWithAuthenticator() {
  return useMutation({
    mutationFn: async (code: string) =>
      loginWithAuthenticator({ email: emailOrThrow(), code }),
    onSuccess: ({ accessToken }) => onLoggedIn(accessToken),
  });
}

// nothing of this account may show for the next one to log in on this phone. the session ends first: the socket closes
// before the chats it writes to go, and the screens reading all of it leave
async function forgetSession() {
  await unregisterForPush();
  await clearAccessToken();
  endSession();
  forgetPending();
  clearDrafts();
  clearLastExplored();
  await clearChats();
  clearMedia();
  queryClient.clear();
  // so the next sign in asks which account
  await GoogleSignin.signOut().catch(() => undefined);
}

export function useLogout() {
  return useMutation({ mutationFn: logout, onSuccess: forgetSession });
}

export function useDeleteAccount() {
  return useMutation({ mutationFn: deleteAccount, onSuccess: forgetSession });
}
