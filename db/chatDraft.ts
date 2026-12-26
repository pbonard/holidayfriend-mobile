import { storageKey } from '@/constants';
import {
  getKVStore,
  removeKVStore,
  removeKVStoreByPrefix,
  setKVStore,
} from '@/db/storage';

// the message being written in each chat, per person logged in, kept when the app closes

function keyOf(user: string, roomId: string) {
  return `${storageKey.CHAT_DRAFT}:${user}:${roomId}`;
}

export function readDraft(user: string, roomId: string) {
  return getKVStore(keyOf(user, roomId));
}

// an empty one isn't kept
export function saveDraft(user: string, roomId: string, text: string) {
  if (text) {
    setKVStore(keyOf(user, roomId), text);
  } else {
    removeKVStore(keyOf(user, roomId));
  }
}

export function clearDrafts() {
  removeKVStoreByPrefix(`${storageKey.CHAT_DRAFT}:`);
}
