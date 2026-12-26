import type { AuthenticatorSetup } from '@/types/auth';

// what the steps of logging in with an email hand each other. only in memory: the app closed midway starts over
let email: string | null = null;
let verificationId: string | null = null;
let setup: AuthenticatorSetup | null = null;

export const emailLogin = {
  getEmail: () => email,
  getVerificationId: () => verificationId,
  getSetup: () => setup,
  // a code mailed for another email must not be used for this one
  start(nextEmail: string, nextVerificationId?: string) {
    email = nextEmail;
    verificationId = nextVerificationId ?? null;
    setup = null;
  },
  setVerificationId(id: string) {
    verificationId = id;
    setup = null;
  },
  setSetup(next: AuthenticatorSetup) {
    setup = next;
    verificationId = null;
  },
  clear() {
    email = null;
    verificationId = null;
    setup = null;
  },
};
