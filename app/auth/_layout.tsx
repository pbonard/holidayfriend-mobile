import { Stack } from 'expo-router';
import { colors } from '@/constants';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        title: '',
        headerBackButtonDisplayMode: 'minimal',
        headerShadowVisible: false,
        headerTintColor: colors.TEXT,
        headerStyle: { backgroundColor: colors.PAGE },
        contentStyle: { backgroundColor: colors.PAGE },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="code" />
      <Stack.Screen name="setup" />
      <Stack.Screen name="authenticator" />
    </Stack>
  );
}
