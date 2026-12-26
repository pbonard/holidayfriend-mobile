import { randomUUID } from 'expo-crypto';
import { generatePresignedURL, sendMessage, uploadToStorage } from '@/api/chat';
import {
  deletePendingFiles,
  keepMedia,
  keepPendingFile,
  pendingFileUri,
} from '@/db/media';
import { saveSentMessage } from '@/db/message';
import { query, transaction } from '@/db/sqlite';
import type { LocalFile, MediaType, MessagingResponse } from '@/types/chat';
import { PUSH_ENABLED } from '@/lib/notification';

// one's own messages until chat answers: shown at the end of their chat as they go, kept when the app closes, and not
// sent with a retry when they fail

export type PendingContentType = 'text' | MediaType;

export type PendingMessage = {
  key: string;
  roomId: string;
  contentType: PendingContentType;
  // a text's, '' for files
  text: string;
  // where the files are on this phone. none for a text
  uris: string[];
  status: 'sending' | 'failed';
  // the files' bytes sent, of all, from 0 to 1
  progress: number;
  // the files' names once uploaded, as in its record: what finds them relayed (isRelayOf)
  uploaded?: string[];
};

type PendingFile = { name: string; mimeType: string };

type PendingRecord = {
  key: string;
  roomId: string;
  contentType: PendingContentType;
  text: string;
  files: PendingFile[];
  // the names the storage keeps them under, once uploaded: a retry only sends the message
  uploaded?: string[];
};

type PendingRow = {
  key: string;
  room_id: string;
  content_type: PendingContentType;
  text: string | null;
  files: string | null;
  uploaded: string | null;
};

const NONE: readonly PendingMessage[] = [];
// what my-server's chat answers to a message naming files it doesn't know as uploaded (gone, or sent already)
const BAD_REQUEST = 'bad request';

let userId: string | null = null;
let pending: Readonly<Record<string, readonly PendingMessage[]>> = {};
// the ones on their way: one tapped twice goes once
const running = new Set<string>();
// of those, the ones chat relayed back before it answered
const relayedWhileRunning = new Set<string>();
const listeners = new Set<() => void>();

// --- in memory, for the screens ---

function notify() {
  listeners.forEach((listener) => listener());
}

function setRoom(roomId: string, items: readonly PendingMessage[]) {
  pending = { ...pending, [roomId]: items };
  notify();
}

function update(roomId: string, key: string, change: Partial<PendingMessage>) {
  setRoom(
    roomId,
    getPending(roomId).map((item) =>
      item.key === key ? { ...item, ...change } : item,
    ),
  );
}

function drop(roomId: string, key: string) {
  setRoom(
    roomId,
    getPending(roomId).filter((item) => item.key !== key),
  );
}

function toPending(
  record: PendingRecord,
  status: PendingMessage['status'],
): PendingMessage {
  return {
    key: record.key,
    roomId: record.roomId,
    contentType: record.contentType,
    text: record.text,
    uris: record.files.map(({ name }) => pendingFileUri(name)),
    status,
    progress: 0,
    uploaded: record.uploaded,
  };
}

export function subscribePending(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getPending(roomId: string) {
  return pending[roomId] ?? NONE;
}

// --- what's kept ---

async function putRecord(user: string, record: PendingRecord) {
  await transaction((sql) =>
    sql(
      `INSERT INTO pending (user, key, position, room_id, content_type, text, files, uploaded)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (user, key) DO UPDATE SET uploaded = excluded.uploaded`,
      [
        user,
        record.key,
        Date.now(),
        record.roomId,
        record.contentType,
        record.text,
        JSON.stringify(record.files),
        record.uploaded ? JSON.stringify(record.uploaded) : null,
      ],
    ),
  );
}

async function getRecords(user: string, key?: string) {
  const rows = await query<PendingRow>(
    `SELECT key, room_id, content_type, text, files, uploaded FROM pending
     WHERE user = ?${key === undefined ? '' : ' AND key = ?'} ORDER BY position`,
    key === undefined ? [user] : [user, key],
  );
  return rows.map(
    (row): PendingRecord => ({
      key: row.key,
      roomId: row.room_id,
      contentType: row.content_type,
      text: row.text ?? '',
      files: JSON.parse(row.files ?? '[]') as PendingFile[],
      uploaded: row.uploaded
        ? (JSON.parse(row.uploaded) as string[])
        : undefined,
    }),
  );
}

async function deleteRecord(user: string, record: PendingRecord) {
  await transaction((sql) =>
    sql(`DELETE FROM pending WHERE user = ? AND key = ?`, [user, record.key]),
  );
  deletePendingFiles(record.files.map(({ name }) => name));
}

// --- sending ---

// the message to chat, as chat took it
async function deliver(
  user: string,
  { roomId, contentType }: PendingRecord,
  contents: string[],
): Promise<MessagingResponse> {
  const { id } = await sendMessage({
    toIdType: 'personal',
    toId: roomId,
    contentType,
    contents,
    noPush: !PUSH_ENABLED,
  });
  return { id, roomId, fromId: user, contentType, contents };
}

// the files straight to the storage, kept here under their new names, the names kept in the record
async function upload(user: string, record: PendingRecord) {
  const { key, roomId, files } = record;
  const contentType = record.contentType as MediaType;
  const uris = files.map(({ name }) => pendingFileUri(name));
  const uploads = await generatePresignedURL({ contentType, n: files.length });
  const progress = files.map(() => 0);
  await Promise.all(
    uploads.map((presigned, index) =>
      uploadToStorage(
        presigned,
        { uri: uris[index], mimeType: files[index].mimeType },
        (sent, total) => {
          progress[index] = total > 0 ? sent / total : 0;
          update(roomId, key, {
            progress:
              progress.reduce((sum, each) => sum + each, 0) / files.length,
          });
        },
      ),
    ),
  );
  const uploaded = uploads.map(({ filename }) => filename);
  await keepMedia(contentType, uploaded, uris);
  await putRecord(user, { ...record, uploaded });
  update(roomId, key, { uploaded });
  return uploaded;
}

async function sendRecord(user: string, record: PendingRecord) {
  if (record.contentType === 'text') {
    return deliver(user, record, [record.text]);
  }
  if (record.uploaded) {
    try {
      return await deliver(user, record, record.uploaded);
    } catch (error) {
      // chat no longer knows them as uploaded: up again, under new names
      if (!(error instanceof Error && error.message === BAD_REQUEST)) {
        throw error;
      }
    }
  }
  return deliver(user, record, await upload(user, record));
}

// answered, it's sent: kept as a message with chat's id, then out of here, so it shows as a message before its pending
// one goes. the relay that comes later is kept once. failed, it stays as not sent, to retry
async function run(user: string, key: string) {
  if (running.has(key)) return;
  running.add(key);
  try {
    const [record] = await getRecords(user, key);
    if (!record) return;
    update(record.roomId, key, { status: 'sending', progress: 0 });
    let sent: MessagingResponse;
    try {
      sent = await sendRecord(user, record);
    } catch {
      if (relayedWhileRunning.has(key)) {
        // the answer was lost, the message wasn't
        await deleteRecord(user, record);
        drop(record.roomId, key);
      } else {
        update(record.roomId, key, { status: 'failed' });
      }
      return;
    }
    // logged out meanwhile: nothing of theirs is kept
    if (userId !== user) return;
    try {
      await saveSentMessage(user, sent);
    } finally {
      // sent either way: if it couldn't be kept here, the relay keeps it
      await deleteRecord(user, record);
      drop(record.roomId, key);
    }
  } finally {
    running.delete(key);
    relayedWhileRunning.delete(key);
  }
}

async function start(user: string, record: PendingRecord) {
  const { key, roomId } = record;
  setRoom(roomId, [...getPending(roomId), toPending(record, 'sending')]);
  try {
    await putRecord(user, record);
  } catch (error) {
    drop(roomId, key);
    throw error;
  }
  await run(user, key);
}

// both throw only when it couldn't be kept on this phone, so it isn't on its way at all
export function sendText(user: string, roomId: string, text: string) {
  return start(user, {
    key: randomUUID(),
    roomId,
    contentType: 'text',
    text,
    files: [],
  });
}

// photos or videos picked, or a voice message recorded, as one message
export async function sendMedia(
  user: string,
  roomId: string,
  contentType: MediaType,
  picked: LocalFile[],
) {
  const files = await Promise.all(
    picked.map(async (file) => ({
      name: await keepPendingFile(file),
      mimeType: file.mimeType,
    })),
  );
  await start(user, {
    key: randomUUID(),
    roomId,
    contentType,
    text: '',
    files,
  });
}

export function retryPending(user: string, key: string) {
  void run(user, key).catch(() => undefined);
}

// not sent, and not to be
export async function deletePending(user: string, roomId: string, key: string) {
  const [record] = await getRecords(user, key);
  if (record) await deleteRecord(user, record);
  drop(roomId, key);
}

// as the app starts: what the last time left, as not sent, to retry or delete
export async function restorePending(user: string) {
  if (userId === user) return;
  userId = user;
  pending = {};
  notify();
  let records: PendingRecord[];
  try {
    records = await getRecords(user);
  } catch {
    return;
  }
  if (userId !== user) return;
  const next: Record<string, PendingMessage[]> = {};
  for (const record of records) {
    // one sent while they were being read is on its way already
    if (running.has(record.key)) continue;
    (next[record.roomId] ??= []).push(toPending(record, 'failed'));
  }
  for (const [roomId, items] of Object.entries(pending)) {
    next[roomId] = [...(next[roomId] ?? []), ...items];
  }
  pending = next;
  notify();
}

// logged out or the account deleted: none shown. their records go with db/message's clearChats
export function forgetPending() {
  userId = null;
  pending = {};
  notify();
}

// whether a message chat relayed is this pending one whose answer never came, only when that's certain: by its
// uploaded files, names chat made for this one alone. a text has nothing of chat's to know it by: it stays not sent
// until it's retried or deleted
type Relayable = Pick<PendingRecord, 'contentType' | 'uploaded'>;

function isRelayOf(record: Relayable, message: MessagingResponse) {
  return (
    message.contentType === record.contentType &&
    (record.uploaded?.some((name) => message.contents?.includes(name)) ?? false)
  );
}

export async function settlePending(
  user: string,
  messages: MessagingResponse[],
) {
  const mine = messages.filter(({ fromId }) => fromId === user);
  if (mine.length === 0) return;
  const relayed = (item: Relayable) =>
    mine.some((message) => isRelayOf(item, message));
  const records = await getRecords(user);
  for (const record of records.filter(relayed)) {
    // on its way: run() finishes it
    if (running.has(record.key)) {
      relayedWhileRunning.add(record.key);
      continue;
    }
    await deleteRecord(user, record);
    drop(record.roomId, record.key);
  }
}
