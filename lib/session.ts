import { useSyncExternalStore } from 'react';

// whether someone is logged in with a profile, as far as this phone knows. set once their profile loads, unset when
// they log out or the server says their session is over. the root layout keeps the chat's socket open while it's true,
// and goes to the login screen when a session ends
let active = false;
let onEnded: (() => void) | null = null;
const listeners = new Set<() => void>();

function set(value: boolean) {
  if (active === value) return;
  active = value;
  listeners.forEach((listener) => listener());
}

export function startSession() {
  set(true);
}

// logged out, the account deleted, or the refresh token no longer valid: to the login screen from wherever it was
export function endSession() {
  set(false);
  onEnded?.();
}

export function setSessionEndedHandler(handler: () => void) {
  onEnded = handler;
  return () => {
    if (onEnded === handler) onEnded = null;
  };
}

export function useSessionActive() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => active,
  );
}
