import { useEffect } from 'react';
import { AppState } from 'react-native';
import { router } from 'expo-router';
import {
  clearLastNotificationResponse,
  useLastNotificationResponse,
} from 'expo-notifications';
import { useMyId } from '@/hooks/useChat';
import { registerForPush } from '@/lib/notification';
import { isInCall } from '@/lib/voiceCall';

// push notifications while someone's logged in: this phone is registered for them, and a tap on one opens the chats
export function useNotifications() {
  const myId = useMyId();
  const response = useLastNotificationResponse();

  useEffect(() => {
    if (!myId) return;
    let registered = false;
    let registering = false;
    const register = async (ask: boolean) => {
      if (registered || registering) return;
      registering = true;
      try {
        registered = await registerForPush(ask);
      } catch (error) {
        // tried again as the app comes back
        console.warn("Couldn't register for notifications", error);
      } finally {
        registering = false;
      }
    };
    void register(true);
    // allowed in the phone's settings meanwhile, or it failed before
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void register(false);
    });
    return () => subscription.remove();
  }, [myId]);

  useEffect(() => {
    if (!response) return;
    clearLastNotificationResponse();
    // leaving the chat would hang up
    if (isInCall()) return;
    // the server doesn't say which chat it's from: the list has it on top
    if (router.canDismiss()) router.dismissAll();
    router.navigate('/chats');
  }, [response]);
}
