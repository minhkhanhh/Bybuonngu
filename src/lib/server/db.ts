import { Database } from 'bun:sqlite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const configuredDataDir = process.env.DATA_DIR;
const dataDir = configuredDataDir ? path.resolve(root, configuredDataDir) : path.join(root, 'data');

export const paths = {
	root,
	dataDir,
	dbPath: path.join(dataDir, 'bybuonngu.db'),
	mediaDir: path.join(dataDir, 'media'),
	imageDir: path.join(root, 'Image')
};

const schema = `
CREATE TABLE IF NOT EXISTS admin_users (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	username TEXT NOT NULL UNIQUE,
	password_hash TEXT NOT NULL,
	created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
	token_hash TEXT PRIMARY KEY,
	user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
	created_at TEXT NOT NULL,
	expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS media (
	id TEXT PRIMARY KEY,
	kind TEXT NOT NULL,
	storage_name TEXT NOT NULL,
	alt TEXT NOT NULL,
	width INTEGER NOT NULL,
	height INTEGER NOT NULL,
	visible INTEGER NOT NULL DEFAULT 1,
	views INTEGER NOT NULL DEFAULT 0,
	position INTEGER NOT NULL DEFAULT 0,
	source_name TEXT,
	created_at TEXT NOT NULL,
	updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS analytics_events (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	type TEXT NOT NULL,
	media_id TEXT,
	visitor_hash TEXT NOT NULL,
	day TEXT NOT NULL,
	created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
	key TEXT PRIMARY KEY,
	value TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_analytics_events_type_day ON analytics_events(type, day);
CREATE INDEX IF NOT EXISTS idx_analytics_events_media ON analytics_events(media_id);
`;

let database: Database | null = null;

export function getDb() {
	if (database) return database;

	mkdirSync(paths.dataDir, { recursive: true });
	mkdirSync(paths.mediaDir, { recursive: true });

	database = new Database(paths.dbPath);
	database.exec('PRAGMA journal_mode = WAL;');
	database.exec('PRAGMA foreign_keys = ON;');
	database.exec(schema);

	return database;
}

export function nowIso() {
	return new Date().toISOString();
}

export function dayKey(date = new Date()) {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
}
