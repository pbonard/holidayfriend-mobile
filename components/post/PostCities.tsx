import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';
import type { Place, PostFeedItem } from '@/types/post';
import { samePlace } from '@/util/citySearch';
import { toneOf } from '@/util/tones';

const MAX_CITIES = 3;

// a post's cities besides the one it's seen from. each opens that city's feed, so a trip leads on to the next
export default function PostCities({
  post,
  place,
  all = false,
}: {
  post: PostFeedItem;
  place: Place;
  all?: boolean;
}) {
  const [showAll, setShowAll] = useState(all);
  const others = post.places.filter((city) => !samePlace(city, place));
  if (others.length === 0) return null;

  const shown = showAll ? others : others.slice(0, MAX_CITIES);
  const hiddenCount = others.length - shown.length;
  const elsewhere = others.length === post.places.length;

  return (
    <View style={styles.cities}>
      <Ionicons name="location-outline" size={15} color={colors.MUTED} />
      <ThemedText style={styles.also}>
        {post.role === 'local'
          ? 'Lives in'
          : elsewhere
            ? 'Going to travel'
            : 'Also going to travel'}
      </ThemedText>
      {shown.map((city) => {
        const { backgroundColor, color } = toneOf(city);
        return (
          <Pressable
            key={`${city.country}-${city.city}`}
            accessibilityRole="link"
            accessibilityLabel={`Explore ${city.city}`}
            hitSlop={4}
            onPress={() =>
              router.dismissTo({ pathname: '/explore', params: { ...city } })
            }
            style={[styles.city, { backgroundColor }]}
          >
            <ThemedText style={[styles.cityName, { color }]}>
              {city.city}
            </ThemedText>
          </Pressable>
        );
      })}
      {hiddenCount > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Show ${hiddenCount} more ${hiddenCount === 1 ? 'city' : 'cities'}`}
          hitSlop={4}
          onPress={() => setShowAll(true)}
          style={[styles.city, styles.more]}
        >
          <ThemedText style={styles.cityName}>+{hiddenCount}</ThemedText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  also: {
    marginRight: 2,
    fontSize: 13,
    color: colors.MUTED,
  },
  city: {
    justifyContent: 'center',
    height: 28,
    paddingHorizontal: 10,
    borderRadius: 14,
  },
  cityName: {
    fontSize: 13,
    fontWeight: '600',
  },
  more: {
    backgroundColor: colors.CONTROL,
  },
});
