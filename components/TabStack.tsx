import { Stack } from 'expo-router';
import { colors } from '@/constants';

// a tab's own stack, for the header over its screen
export default function TabStack({ title }: { title: string }) {
  return (
    <Stack
      screenOptions={{
        title,
        headerShadowVisible: false,
        headerTintColor: colors.TEXT,
        headerStyle: { backgroundColor: colors.PAGE },
        contentStyle: { backgroundColor: colors.PAGE },
      }}
    />
  );
}
