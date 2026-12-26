import { useMemo, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import IconButton from '@/components/IconButton';
import StatusText from '@/components/StatusText';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';
import type { Place } from '@/types/post';
import { CITY_OPTIONS, samePlace, searchCities } from '@/util/citySearch';

interface CityPickerProps {
  open: boolean;
  onClose: () => void;
  onPick: (place: Place) => void;
  label?: string;
  // the ones picked already, left out
  exclude?: Place[];
}

// the cities of the list over the whole screen, with a search. all of them, by country, until something's typed
export default function CityPicker({
  open,
  onClose,
  label = 'Search a city or country',
  ...search
}: CityPickerProps) {
  return (
    <Modal visible={open} animationType="slide" onRequestClose={onClose}>
      <SafeAreaProvider>
        <CitySearch label={label} onClose={onClose} {...search} />
      </SafeAreaProvider>
    </Modal>
  );
}

const NONE: Place[] = [];

// inside the modal, so what was typed is gone when it opens again
function CitySearch({
  label,
  onClose,
  onPick,
  exclude = NONE,
}: Omit<CityPickerProps, 'open' | 'label'> & { label: string }) {
  const [query, setQuery] = useState('');
  const results = useMemo(
    () =>
      query.trim()
        ? searchCities(query, exclude)
        : CITY_OPTIONS.filter(
            (option) => !exclude.some((place) => samePlace(place, option)),
          ),
    [query, exclude],
  );

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <View style={styles.bar}>
        <View style={styles.field}>
          <Ionicons name="search" size={18} color={colors.MUTED} />
          <TextInput
            accessibilityLabel={label}
            autoFocus
            autoCorrect={false}
            autoCapitalize="words"
            clearButtonMode="while-editing"
            keyboardAppearance="dark"
            placeholder={label}
            placeholderTextColor={colors.PLACEHOLDER}
            returnKeyType="search"
            value={query}
            onChangeText={setQuery}
            style={styles.input}
          />
        </View>
        <IconButton icon="close" label="Close" onPress={onClose} />
      </View>
      <KeyboardAvoidingView behavior="padding" style={styles.list}>
        <FlatList
          data={results}
          keyExtractor={({ country, city }) => `${country}-${city}`}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                onPick({ country: item.country, city: item.city });
                onClose();
              }}
              style={({ pressed }) => [
                styles.option,
                pressed && styles.optionPressed,
              ]}
            >
              <ThemedText>{item.label}</ThemedText>
            </Pressable>
          )}
          ListEmptyComponent={
            <StatusText>No city like that in our list.</StatusText>
          }
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.PAGE,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingLeft: 16,
    paddingRight: 8,
    borderBottomWidth: 1,
    borderColor: colors.CARD_BORDER,
  },
  field: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.BORDER,
    borderRadius: 12,
    backgroundColor: colors.INPUT,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: colors.TEXT,
  },
  list: {
    flex: 1,
  },
  option: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.CARD_BORDER,
  },
  optionPressed: {
    backgroundColor: colors.CONTROL,
  },
});
