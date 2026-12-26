import { CITIES_BY_COUNTRY, COUNTRIES } from '@/constants/cities';
import type { AuthorBasedIn, Place } from '@/types/post';

// the city search of the post form's places and the explore screen, over the cities of CITIES_BY_COUNTRY
const MAX_RESULTS = 30;

// lowercased and without accents, so "sao" finds São Paulo
export function normalize(text: string) {
  return (
    text
      .normalize('NFD')
      // the accents NFD split off
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  );
}

export type CityOption = Place & {
  label: string;
  cityKey: string;
  countryKey: string;
};

// every city we have, as "City, Country"
export const CITY_OPTIONS: CityOption[] = COUNTRIES.flatMap(({ code, name }) =>
  (CITIES_BY_COUNTRY[code] ?? []).map((city) => ({
    country: code,
    city,
    label: `${city}, ${name}`,
    cityKey: normalize(city),
    countryKey: normalize(name),
  })),
);

const COUNTRY_NAMES = new Map(COUNTRIES.map(({ code, name }) => [code, name]));

export function countryName(country: string) {
  return COUNTRY_NAMES.get(country) ?? country;
}

export function placeLabel({ country, city }: Place) {
  return `${city}, ${COUNTRY_NAMES.get(country) ?? country}`;
}

// where an author is based in as they show it: "Tokyo, Japan", or "Japan" when they show only the country
export function basedInLabel({ country, city }: AuthorBasedIn) {
  return city ? `${city}, ${countryName(country)}` : countryName(country);
}

export function samePlace(a: Place, b: Place) {
  return a.country === b.country && a.city === b.city;
}

// cities starting with the query first, then cities containing it, then cities of a matching country
export function searchCities(
  query: string,
  exclude: Place[] = [],
): CityOption[] {
  const key = normalize(query.trim());
  if (!key) {
    return [];
  }
  const rank = (option: CityOption) => {
    if (option.cityKey.startsWith(key)) return 0;
    if (option.cityKey.includes(key)) return 1;
    if (option.countryKey.startsWith(key)) return 2;
    // "tokyo, ja" as typed out in full
    if (`${option.cityKey}, ${option.countryKey}`.includes(key)) return 3;
    return -1;
  };
  return CITY_OPTIONS.map((option) => ({ option, rank: rank(option) }))
    .filter(
      ({ option, rank }) =>
        rank >= 0 && !exclude.some((place) => samePlace(place, option)),
    )
    .sort(
      (a, b) => a.rank - b.rank || a.option.label.localeCompare(b.option.label),
    )
    .slice(0, MAX_RESULTS)
    .map(({ option }) => option);
}

// the city of a screen's route params, null when it isn't one of the list's
export function placeFromParams({
  country,
  city,
}: {
  country?: string;
  city?: string;
}): Place | null {
  return country && city && CITIES_BY_COUNTRY[country]?.includes(city)
    ? { country, city }
    : null;
}
