import { Directory, File, Paths } from 'expo-file-system';
import { randomUUID } from 'expo-crypto';
import { getSignedURL } from '@/api/chat';
import type { LocalFile, MediaType, MessagingResponse } from '@/types/chat';

// the chats' photos, videos and recordings, kept on this phone: downloaded as their message arrives, then shown from
// here. the names are my-server's uuids, so a file is never replaced under its name. only names are ever stored, never
// a full path: an ios app's folder moves with every update

// a player can't tell what a file without an extension is
const EXTENSIONS: Record<MediaType, string> = {
  image: '',
  video: '.mp4',
  audio: '.m4a',
};

const inflight = new Map<string, Promise<string>>();

function directory(name: 'chat-media' | 'chat-pending') {
  const folder = new Directory(Paths.document, name);
  folder.create({ intermediates: true, idempotent: true });
  return folder;
}

function mediaFile(contentType: MediaType, filename: string) {
  return new File(
    directory('chat-media'),
    `${contentType}-${filename}${EXTENSIONS[contentType]}`,
  );
}

// where the file is on this phone, downloaded first when it isn't
export function getMedia(
  contentType: MediaType,
  filename: string,
): Promise<string> {
  const key = `${contentType}/${filename}`;
  const going = inflight.get(key);
  if (going) return going;

  const getting = (async () => {
    const file = mediaFile(contentType, filename);
    if (file.exists) return file.uri;
    const { url } = await getSignedURL({ contentType, filename });
    // moved into place only once it's whole
    await File.downloadFileAsync(url, file, { idempotent: true });
    return file.uri;
  })().finally(() => inflight.delete(key));
  inflight.set(key, getting);
  return getting;
}

function isMediaType(contentType: string): contentType is MediaType {
  return contentType in EXTENSIONS;
}

// the files of messages just received, in the background. one that fails is tried again when it shows
export function downloadMessagesMedia(messages: MessagingResponse[]) {
  messages.forEach(({ contentType, contents }) => {
    if (!isMediaType(contentType)) return;
    contents?.forEach((filename) => {
      getMedia(contentType, filename).catch(() => undefined);
    });
  });
}

// --- files on their way ---

// a file picked or recorded is in a temporary folder the phone may empty: copied where a message not sent yet keeps
// it. the name is what's stored
export async function keepPendingFile({ uri }: LocalFile) {
  const extension = uri.match(/\.[A-Za-z0-9]+$/)?.[0] ?? '';
  const name = `${randomUUID()}${extension}`;
  await new File(uri).copy(new File(directory('chat-pending'), name));
  return name;
}

export function pendingFileUri(name: string) {
  return new File(directory('chat-pending'), name).uri;
}

export function deletePendingFiles(names: string[]) {
  names.forEach((name) => {
    try {
      new File(directory('chat-pending'), name).delete();
    } catch {
      // gone already
    }
  });
}

// one's own files just uploaded, kept under their new names, so they're never downloaded back
export async function keepMedia(
  contentType: MediaType,
  filenames: string[],
  uris: string[],
) {
  await Promise.all(
    filenames.map(async (filename, index) => {
      try {
        const kept = mediaFile(contentType, filename);
        if (!kept.exists) await new File(uris[index]).copy(kept);
      } catch {
        // downloaded when it shows
      }
    }),
  );
}

// logged out or the account deleted
export function clearMedia() {
  for (const name of ['chat-media', 'chat-pending'] as const) {
    try {
      directory(name).delete();
    } catch {
      // nothing kept
    }
  }
}
