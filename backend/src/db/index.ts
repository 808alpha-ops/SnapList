import fs from 'node:fs';
import path from 'node:path';

import Database from 'better-sqlite3';

import { createEbayTokensTable, createListingsTable } from './schema';

const dataDirectory = path.resolve(process.cwd(), 'data');
fs.mkdirSync(dataDirectory, { recursive: true });

const dbPath = path.join(dataDirectory, 'snaplist.db');

export const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.exec(createListingsTable);
db.exec(createEbayTokensTable);
db.exec('UPDATE listings SET image_base64 = NULL WHERE image_base64 IS NOT NULL');
