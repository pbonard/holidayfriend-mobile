import { router, Stack } from 'expo-router';
import IconButton from '@/components/IconButton';

// a close button in the header of a first screen of a stack of its own, where there's no back button. none when
// there's nowhere to go back to
export default function HeaderClose() {
  if (!router.canGoBack()) return null;
  return (
    <Stack.Screen
      options={{
        headerLeft: () => (
          <IconButton
            icon="close"
            label="Close"
            onPress={() => router.back()}
          />
        ),
      }}
    />
  );
}
