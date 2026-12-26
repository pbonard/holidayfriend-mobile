import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

type Param = string | number | null;
export type Sql = (statement: string, params?: Param[]) => Promise<void>;

const DATABASE_NAME = 'holidayfriend.db';

// per person logged in (user), as the web app keeps them. pending: one's own messages chat hasn't answered yet, files
// the picked ones as JSON, uploaded the names the storage keeps them under
const SCHEMA = `
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS message (
  user TEXT NOT NULL,
  id TEXT NOT NULL,
  room_id TEXT NOT NULL,
  from_id TEXT NOT NULL,
  content_type TEXT NOT NULL,
  contents TEXT NOT NULL,
  PRIMARY KEY (user, id)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS message_room ON message (user, room_id, id);
CREATE TABLE IF NOT EXISTS room (
  user TEXT NOT NULL,
  room_id TEXT NOT NULL,
  read_id TEXT NOT NULL,
  PRIMARY KEY (user, room_id)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS meta (
  user TEXT NOT NULL,
  name TEXT NOT NULL,
  value TEXT NOT NULL,
  PRIMARY KEY (user, name)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS pending (
  user TEXT NOT NULL,
  key TEXT NOT NULL,
  position INTEGER NOT NULL,
  room_id TEXT NOT NULL,
  content_type TEXT NOT NULL,
  text TEXT,
  files TEXT,
  uploaded TEXT,
  PRIMARY KEY (user, key)
) WITHOUT ROWID;
`;

let opening: Promise<SQLiteDatabase> | null = null;

function open() {
  opening ??= (async () => {
    try {
      const db = await openDatabaseAsync(DATABASE_NAME);
      await db.execAsync(SCHEMA);
      return db;
    } catch (error) {
      // tried again the next time
      opening = null;
      throw error;
    }
  })();
  return opening;
}

// one at a time: a transaction is of the whole connection, so anything run meanwhile would be part of it
let last: Promise<unknown> = Promise.resolve();

function enqueue<T>(work: (db: SQLiteDatabase) => Promise<T>): Promise<T> {
  const result = last.then(async () => work(await open()));
  last = result.catch(() => undefined);
  return result;
}

export function query<Row>(statement: string, params: Param[] = []) {
  return enqueue((db) => db.getAllAsync<Row>(statement, params));
}

// all of it or none. only its own sql runs in it: a query() inside it would wait for it forever
export function transaction(work: (sql: Sql) => Promise<void>) {
  return enqueue((db) =>
    db.withTransactionAsync(() =>
      work(async (statement, params = []) => {
        await db.runAsync(statement, params);
      }),
    ),
  );
}
