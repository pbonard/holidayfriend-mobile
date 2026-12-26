import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import CitySearchButton from '@/components/CitySearchButton';
import FieldError from '@/components/FieldError';
import FieldLabel from '@/components/FieldLabel';
import IconButton from '@/components/IconButton';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';
import type { ProfileFormValue } from '@/types/profile';
import { placeLabel } from '@/util/citySearch';

// the city and its country are picked together
export default function BasedInInput() {
  const { control, setValue } = useFormContext<ProfileFormValue>();
  const country = useWatch({ control, name: 'basedInCountry' });
  return (
    <Controller
      name="basedInCity"
      control={control}
      rules={{ validate: (city) => Boolean(city) || 'Select your city' }}
      render={({ field: { value: city, onChange }, fieldState: { error } }) => (
        <View>
          <FieldLabel required>Currently based in</FieldLabel>
          {city ? (
            <View style={styles.picked}>
              <Ionicons
                name="location-outline"
                size={18}
                color={colors.MUTED}
              />
              <ThemedText style={styles.city}>
                {placeLabel({ country, city })}
              </ThemedText>
              <IconButton
                icon="close"
                label={`Change ${city}`}
                size={18}
                onPress={() => {
                  setValue('basedInCountry', '');
                  onChange('');
                }}
              />
            </View>
          ) : (
            <CitySearchButton
              label="Search your city"
              invalid={Boolean(error)}
              onPick={(place) => {
                setValue('basedInCountry', place.country);
                onChange(place.city);
              }}
            />
          )}
          <FieldError message={error?.message} />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  picked: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 50,
    paddingLeft: 14,
    paddingRight: 4,
    borderWidth: 1,
    borderColor: colors.BORDER,
    borderRadius: 12,
    backgroundColor: colors.INPUT,
  },
  city: {
    flex: 1,
  },
});
