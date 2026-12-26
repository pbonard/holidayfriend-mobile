import { useActionSheet } from '@expo/react-native-action-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants';

export interface Option {
  label: string;
  danger?: boolean;
  onPress: () => void;
}

// what can be done with something, from its more button: the phone's action sheet. a falsy option is left out
export function useOptions() {
  const { showActionSheetWithOptions } = useActionSheet();
  const insets = useSafeAreaInsets();
  return (options: (Option | false | undefined)[]) => {
    const shown = options.filter((option) => Boolean(option)) as Option[];
    showActionSheetWithOptions(
      {
        options: [...shown.map(({ label }) => label), 'Cancel'],
        cancelButtonIndex: shown.length,
        destructiveButtonIndex: shown.flatMap(({ danger }, index) =>
          danger ? [index] : [],
        ),
        userInterfaceStyle: 'dark',
        containerStyle: {
          paddingBottom: insets.bottom,
          backgroundColor: colors.SURFACE,
        },
        textStyle: { color: colors.TEXT },
        destructiveColor: colors.DANGER,
      },
      (index) => {
        if (index !== undefined) shown[index]?.onPress();
      },
    );
  };
}
