import { Alert } from 'react-native';
import Toast from 'react-native-toast-message';
import { NotLoggedInError } from '@/api/axios';

export function showError(error: unknown, fallback: string) {
  // the login screen comes up instead
  if (error instanceof NotLoggedInError) return;
  Toast.show({
    type: 'error',
    text1: (error instanceof Error && error.message) || fallback,
  });
}

interface Confirm {
  title: string;
  description: string;
  confirmLabel: string;
  // shown when what went wrong has no words of its own
  fallbackError: string;
  onConfirm: () => Promise<unknown>;
  doneMessage?: string;
  danger?: boolean;
}

// asks before doing something, then says how it went
export function confirm({
  title,
  description,
  confirmLabel,
  fallbackError,
  onConfirm,
  doneMessage,
  danger = true,
}: Confirm) {
  const run = async () => {
    try {
      await onConfirm();
      if (doneMessage) Toast.show({ type: 'success', text1: doneMessage });
    } catch (error) {
      showError(error, fallbackError);
    }
  };
  Alert.alert(title, description, [
    { text: 'Cancel', style: 'cancel' },
    {
      text: confirmLabel,
      style: danger ? 'destructive' : 'default',
      onPress: () => void run(),
    },
  ]);
}
