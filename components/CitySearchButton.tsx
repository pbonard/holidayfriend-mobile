import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CityPicker from '@/components/CityPicker';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';
import type { Place } from '@/types/post';

// looks like a search field, a tap opens the cities over the screen
export default function CitySearchButton({
  onPick,
  label = 'Search a city or country',
  invalid = false,
}: {
  onPick: (place: Place) => void;
  label?: string;
  invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable
        accessibilityRole="search"
        accessibilityLabel={label}
        onPress={() => setOpen(true)}
        style={[styles.field, invalid && styles.invalid]}
      >
        <Ionicons name="search" size={18} color={colors.MUTED} />
        <ThemedText style={styles.label}>{label}</ThemedText>
      </Pressable>
      <CityPicker
        open={open}
        onClose={() => setOpen(false)}
        onPick={onPick}
        label={label}
      />
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 50,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.BORDER,
    borderRadius: 12,
    backgroundColor: colors.INPUT,
  },
  invalid: {
    borderColor: colors.DANGER,
  },
  label: {
    color: colors.PLACEHOLDER,
  },
});
