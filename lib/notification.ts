import { Platform } from 'react-native';
import {
  dismissAllNotificationsAsync,
  getDevicePushTokenAsync,
  getExpoPushTokenAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  setNotificationChannelAsync,
  AndroidImportance,
  unregisterForNotificationsAsync,
} from 'expo-notifications';
import { registerNotification } from '@/api/notification';

// off until the backend runs holidayfriend's notification services, see README.md. while it's off, messages are sent
// with noPush, or the server's messagerelay would hand them on to a topic nobody reads
export const PUSH_ENABLED =
  process.env.EXPO_PUBLIC_PUSH_NOTIFICATIONS === 'true';

// app.json's defaultChannel
const CHANNEL_ID = 'default';

// tells the server where to push for the person logged in. false when they don't allow notifications. ask shows the
// phone's question, when it wasn't answered yet
export async function registerForPush(ask: boolean): Promise<boolean> {
  if (Platform.OS === 'android') {
    await setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Messages',
      importance: AndroidImportance.HIGH,
    });
  }
  const { granted } = await (ask
    ? requestPermissionsAsync()
    : getPermissionsAsync());
  if (!granted) return false;
  // the server pushes to android through firebase, and to ios through expo
  const { data } =
    Platform.OS === 'android'
      ? await getDevicePushTokenAsync()
      : await getExpoPushTokenAsync();
  await registerNotification({ os: Platform.OS, devicePushToken: data });
  return true;
}

// logged out: the server has no way to forget a phone, so the phone stops taking what's pushed to it. registering
// again undoes it
export async function unregisterForPush() {
  if (!PUSH_ENABLED) return;
  await unregisterForNotificationsAsync().catch(() => undefined);
  await dismissAllNotificationsAsync().catch(() => undefined);
}
