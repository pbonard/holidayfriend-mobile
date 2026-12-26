import { StyleSheet, Switch, View } from 'react-native';
import { Controller, useFormContext } from 'react-hook-form';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';
import type { ProfileFormValue } from '@/types/profile';

// two switches over one value, so a city never shows without its country
export default function ShowBasedInInput() {
  const { control } = useFormContext<ProfileFormValue>();
  return (
    <Controller
      name="showBasedIn"
      control={control}
      render={({ field: { value, onChange } }) => (
        <View style={styles.toggles}>
          <Toggle
            label="Show your country"
            description="On your posts, so people from home can find you"
            checked={value !== 'none'}
            onChange={(on) => onChange(on ? 'country' : 'none')}
          />
          <Toggle
            label="Show your city"
            description="Shows your country too"
            checked={value === 'city'}
            onChange={(on) => onChange(on ? 'city' : 'country')}
          />
        </View>
      )}
    />
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <ThemedText style={styles.label}>{label}</ThemedText>
        <ThemedText style={styles.description}>{description}</ThemedText>
      </View>
      <Switch
        accessibilityLabel={label}
        value={checked}
        onValueChange={onChange}
        trackColor={{ false: colors.BORDER, true: colors.ACCENT }}
        thumbColor={colors.TEXT}
        ios_backgroundColor={colors.BORDER}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  toggles: {
    gap: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  text: {
    flexShrink: 1,
    gap: 2,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.MUTED,
  },
});
