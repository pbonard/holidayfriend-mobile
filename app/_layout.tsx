import { useEffect } from 'react';
import { router, SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { setAudioModeAsync } from 'expo-audio';
import { useFonts } from 'expo-font';
import {
  Newsreader_300Light_Italic,
  Newsreader_400Regular,
} from '@expo-google-fonts/newsreader';
import { DarkTheme, ThemeProvider } from 'expo-router/react-navigation';
import { ActionSheetProvider } from '@expo/react-native-action-sheet';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import queryClient from '@/api/queryClient';
import AppToast from '@/components/AppToast';
import { colors, fonts } from '@/constants';
import { useChatConnection } from '@/hooks/useChat';
import { useNotifications } from '@/hooks/useNotification';
import { PUSH_ENABLED } from '@/lib/notification';
import { setSessionEndedHandler, useSessionActive } from '@/lib/session';

void SplashScreen.preventAutoHideAsync();

GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_SIGN_IN_WEB_CLIENT_ID,
});

// voice messages and videos play with the phone on silent too
setAudioModeAsync({ playsInSilentMode: true }).catch(() => undefined);

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.LINK,
    background: colors.PAGE,
    card: colors.PAGE,
    text: colors.TEXT,
    border: colors.CARD_BORDER,
    notification: colors.DANGER,
  },
};

export default function RootLayout() {
  const [fontsLoaded, fontsError] = useFonts({
    [fonts.SERIF]: Newsreader_400Regular,
    [fonts.SERIF_ITALIC]: Newsreader_300Light_Italic,
  });
  const ready = fontsLoaded || fontsError !== null;

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider value={theme}>
        <ActionSheetProvider>
          <QueryClientProvider client={queryClient}>
            <StatusBar style="light" />
            <RootNavigator />
            <AppToast />
          </QueryClientProvider>
        </ActionSheetProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function RootNavigator() {
  const sessionActive = useSessionActive();

  useEffect(
    () =>
      setSessionEndedHandler(() => {
        if (router.canDismiss()) router.dismissAll();
        router.replace('/auth');
      }),
    [],
  );

  return (
    <>
      {sessionActive && <ChatConnection />}
      {sessionActive && PUSH_ENABLED && <Notifications />}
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
        <Stack.Screen
          name="index"
          options={{ headerShown: false, animation: 'none' }}
        />
        <Stack.Screen
          name="(tabs)"
          options={{ headerShown: false, animation: 'fade' }}
        />
        <Stack.Screen
          name="auth"
          options={{ headerShown: false, animation: 'fade' }}
        />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="chat/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="profile/[id]" />
        <Stack.Screen name="post/[id]" />
        <Stack.Screen
          name="post/create"
          options={{ title: 'Create a post', presentation: 'modal' }}
        />
        <Stack.Screen
          name="post/edit"
          options={{ title: 'Edit post', presentation: 'modal' }}
        />
      </Stack>
    </>
  );
}

// the chat's socket while someone's logged in, whichever screen is shown: messages arrive on any of them
function ChatConnection() {
  useChatConnection();
  return null;
}

function Notifications() {
  useNotifications();
  return null;
}
