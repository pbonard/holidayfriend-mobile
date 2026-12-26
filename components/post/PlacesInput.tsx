import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Controller, useFormContext } from 'react-hook-form';
import CityPicker from '@/components/CityPicker';
import FieldError from '@/components/FieldError';
import FieldLabel from '@/components/FieldLabel';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';
import type { PostFormValue } from '@/types/post';
import { placeLabel, samePlace } from '@/util/citySearch';
import { toneOf } from '@/util/tones';

// where a traveler is going, one city or more
export default function PlacesInput() {
  const { control } = useFormContext<PostFormValue>();
  const [adding, setAdding] = useState(false);
  return (
    <Controller
      name="places"
      control={control}
      rules={{
        validate: (places, { role }) =>
          role === 'local' || places.length > 0 || 'Add where you travel',
      }}
      render={({ field: { value: places, onChange }, fieldState: { error } }) => (
        <View>
          <FieldLabel>Where</FieldLabel>
          <View style={styles.places}>
            {places.map((place) => {
              const { backgroundColor, color } = toneOf(place);
              const label = placeLabel(place);
              return (
                <Pressable
                  key={label}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${label}`}
                  onPress={() =>
                    onChange(places.filter((each) => !samePlace(each, place)))
                  }
                  style={[styles.chip, { backgroundColor }]}
                >
                  <ThemedText style={[styles.label, { color }]}>
                    {label}
                  </ThemedText>
                  <Ionicons name="close" size={15} color={color} />
                </Pressable>
              );
            })}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add a place"
              onPress={() => setAdding(true)}
              style={[styles.chip, styles.add, error && styles.invalid]}
            >
              <Ionicons name="add" size={17} color={colors.MUTED} />
              <ThemedText style={styles.addLabel}>Add a city</ThemedText>
            </Pressable>
          </View>
          <FieldError message={error?.message} />
          <CityPicker
            open={adding}
            onClose={() => setAdding(false)}
            exclude={places}
            onPick={(place) => onChange([...places, place])}
          />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  places: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 18,
  },
  label: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  add: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.BORDER,
  },
  invalid: {
    borderColor: colors.DANGER,
  },
  addLabel: {
    fontSize: 15,
    color: colors.MUTED,
  },
});
