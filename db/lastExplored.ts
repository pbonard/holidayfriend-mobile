import { storageKey } from '@/constants';
import { CITIES_BY_COUNTRY } from '@/constants/cities';
import { getKVStore, removeKVStore, setKVStore } from '@/db/storage';
import type { Place } from '@/types/post';

// the city explored last, where the explore tab starts. a new phone starts at the city of one's profile

// null when nothing's kept, or the city is no longer in the list
export function readLastExplored(): Place | null {
  try {
    const { country, city } = JSON.parse(
      getKVStore(storageKey.LAST_EXPLORED),
    ) as Place;
    return CITIES_BY_COUNTRY[country]?.includes(city)
      ? { country, city }
      : null;
  } catch {
    return null;
  }
}

export function saveLastExplored({ country, city }: Place) {
  setKVStore(storageKey.LAST_EXPLORED, JSON.stringify({ country, city }));
}

export function clearLastExplored() {
  removeKVStore(storageKey.LAST_EXPLORED);
}
