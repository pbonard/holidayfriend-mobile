import { deleteItemAsync, getItemAsync, setItemAsync } from 'expo-secure-store';
import Storage from 'expo-sqlite/kv-store';

export async function setSecure(key: string, value: string): Promise<void> {
  await setItemAsync(key, value);
}

export async function getSecureAsync(key: string): Promise<string> {
  return (await getItemAsync(key)) ?? '';
}

export async function deleteSecure(key: string): Promise<void> {
  await deleteItemAsync(key);
}

export function getKVStore(key: string): string {
  return Storage.getItemSync(key) ?? '';
}

export function setKVStore(key: string, value: string) {
  Storage.setItemSync(key, value);
}

export function removeKVStore(key: string) {
  Storage.removeItemSync(key);
}

export function removeKVStoreByPrefix(prefix: string) {
  Storage.getAllKeysSync()
    .filter((key) => key.startsWith(prefix))
    .forEach((key) => Storage.removeItemSync(key));
}
