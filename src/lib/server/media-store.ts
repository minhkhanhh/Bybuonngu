import { copyFile, readdir, unlink, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { getDb, nowIso, paths } from './db';
import { findDimensions } from './media-dimensions';
import {
	defaultBackdropSettings,
	defaultGallerySettings,
	type AdminMediaItem,
	type BackdropSettings,
	type BackdropSource,
	type GalleryLayout,
	type GalleryMediaFilter,
	type GallerySettings,
	type GallerySwapMode,
	type MediaItem,
	type MediaKind
} from '../media';

const imageExtensions = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp']);
const videoExtensions = new Set(['.mp4', '.mov', '.m4v', '.webm']);
const supportedExtensions = new Set([...imageExtensions, ...videoExtensions]);
const maxUploadBytes = 300 * 1024 * 1024;

interface MediaRow {
	id: string;
	kind: string;
	storage_name: string;
	alt: string;
	width: number;
	height: number;
	visible: number;
	views: number;
	position: number;
	source_name: string | null;
	created_at: string;
	updated_at: string;
}

function kindForExtension(extension: string): MediaKind | null {
	if (imageExtensions.has(extension)) return 'image';
	if (videoExtensions.has(extension)) return 'video';
	return null;
}

function isSupportedFileName(fileName: string) {
	return supportedExtensions.has(path.extname(fileName).toLowerCase());
}

function toPublicItem(row: MediaRow): MediaItem {
	return {
		id: row.id,
		kind: row.kind as MediaKind,
		src: `/media/${row.id}`,
		alt: row.alt,
		width: row.width,
		height: row.height
	};
}

function toAdminItem(row: MediaRow): AdminMediaItem {
	return {
		...toPublicItem(row),
		visible: row.visible === 1,
		views: row.views,
		position: row.position,
		sourceName: row.source_name,
		createdAt: row.created_at,
		updatedAt: row.updated_at
	};
}

function getSetting(key: string) {
	const row = getDb().query('SELECT value FROM settings WHERE key = ?').get(key) as { value: string } | null;
	return row?.value ?? null;
}

function setSetting(key: string, value: string) {
	getDb().query('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, value);
}

export function sanitizeBackdropSettings(input: unknown): BackdropSettings {
	const value = (input ?? {}) as Partial<BackdropSettings>;
	const sources: BackdropSource[] = ['top', 'all', 'random', 'manual'];
	const source = sources.includes(value.source as BackdropSource) ? value.source as BackdropSource : defaultBackdropSettings.source;
	const selectedIds = Array.isArray(value.selectedIds)
		? value.selectedIds.filter((id): id is string => typeof id === 'string').map((id) => id.slice(0, 80)).slice(0, 200)
		: [];

	const toNumber = (value: unknown, fallback: number) => {
		const parsed = Number(value);
		return Number.isFinite(parsed) ? parsed : fallback;
	};
	const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

	return {
		enabled: value.enabled === undefined ? defaultBackdropSettings.enabled : Boolean(value.enabled),
		source,
		count: Math.round(clamp(toNumber(value.count, defaultBackdropSettings.count), 6, 60)),
		opacity: clamp(toNumber(value.opacity, defaultBackdropSettings.opacity), 0, 0.5),
		blur: Math.round(clamp(toNumber(value.blur, defaultBackdropSettings.blur), 0, 40)),
		columns: Math.round(clamp(toNumber(value.columns, defaultBackdropSettings.columns), 3, 10)),
		selectedIds
	};
}

export function getBackdropSettings(): BackdropSettings {
	const raw = getSetting('dashboard_backdrop');
	if (!raw) return { ...defaultBackdropSettings, selectedIds: [] };

	try {
		return sanitizeBackdropSettings(JSON.parse(raw));
	} catch {
		return { ...defaultBackdropSettings, selectedIds: [] };
	}
}

export function setBackdropSettings(settings: BackdropSettings) {
	setSetting('dashboard_backdrop', JSON.stringify(sanitizeBackdropSettings(settings)));
}

export function sanitizeGallerySettings(input: unknown): GallerySettings {
	const value = (input ?? {}) as Partial<GallerySettings>;
	const layouts: GalleryLayout[] = ['grid', 'filmstrip'];
	const swapModes: GallerySwapMode[] = ['none', 'continuous', 'random'];
	const mediaFilters: GalleryMediaFilter[] = ['images', 'all'];
	const toNumber = (value: unknown, fallback: number) => {
		const parsed = Number(value);
		return Number.isFinite(parsed) ? parsed : fallback;
	};
	const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

	return {
		layout: layouts.includes(value.layout as GalleryLayout) ? value.layout as GalleryLayout : defaultGallerySettings.layout,
		swapMode: swapModes.includes(value.swapMode as GallerySwapMode) ? value.swapMode as GallerySwapMode : defaultGallerySettings.swapMode,
		intervalSec: Math.round(clamp(toNumber(value.intervalSec, defaultGallerySettings.intervalSec), 2, 120)),
		filmstripSpeedSec: Math.round(clamp(toNumber(value.filmstripSpeedSec, defaultGallerySettings.filmstripSpeedSec), 10, 180)),
		filmstripRows: Math.round(clamp(toNumber(value.filmstripRows, defaultGallerySettings.filmstripRows), 1, 5)),
		filmstripMedia: mediaFilters.includes(value.filmstripMedia as GalleryMediaFilter)
			? value.filmstripMedia as GalleryMediaFilter
			: defaultGallerySettings.filmstripMedia
	};
}

export function getGallerySettings(): GallerySettings {
	const raw = getSetting('gallery_display');
	if (!raw) return { ...defaultGallerySettings };

	try {
		return sanitizeGallerySettings(JSON.parse(raw));
	} catch {
		return { ...defaultGallerySettings };
	}
}

export function setGallerySettings(settings: GallerySettings) {
	setSetting('gallery_display', JSON.stringify(sanitizeGallerySettings(settings)));
}

export function getTftEnabled(): boolean {
	return getSetting('tft_history') !== '0';
}

export function setTftEnabled(enabled: boolean) {
	setSetting('tft_history', enabled ? '1' : '0');
}

export function getGalleryOrder(): string[] {
	const raw = getSetting('gallery_order');
	if (!raw) return [];

	try {
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string').slice(0, 2000) : [];
	} catch {
		return [];
	}
}

export function setGalleryOrder(ids: string[]) {
	setSetting('gallery_order', JSON.stringify(ids.filter((id) => typeof id === 'string').slice(0, 2000)));
}

export function shuffleGalleryOrder(items: MediaItem[]): string[] {
	const ids = items.map((item) => item.id);
	for (let index = ids.length - 1; index > 0; index -= 1) {
		const swapIndex = Math.floor(Math.random() * (index + 1));
		[ids[index], ids[swapIndex]] = [ids[swapIndex], ids[index]];
	}
	return ids;
}

export function applyGalleryOrder(items: MediaItem[], order: string[]): MediaItem[] {
	if (order.length === 0) return items;

	const byId = new Map(items.map((item) => [item.id, item]));
	const used = new Set<string>();
	const ordered: MediaItem[] = [];

	for (const id of order) {
		const item = byId.get(id);
		if (item && !used.has(id)) {
			ordered.push(item);
			used.add(id);
		}
	}

	for (const item of items) {
		if (!used.has(item.id)) ordered.push(item);
	}

	return ordered;
}

async function insertMedia(input: {
	id: string;
	kind: MediaKind;
	storageName: string;
	alt: string;
	width: number;
	height: number;
	position: number;
	sourceName: string | null;
}) {
	const timestamp = nowIso();
	getDb().query(`
		INSERT INTO media (id, kind, storage_name, alt, width, height, visible, views, position, source_name, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, 1, 0, ?, ?, ?, ?)
	`).run(input.id, input.kind, input.storageName, input.alt, input.width, input.height, input.position, input.sourceName, timestamp, timestamp);
}

function nextPosition() {
	const row = getDb().query('SELECT COALESCE(MAX(position), -1) AS position FROM media').get() as { position: number };
	return row.position + 1;
}

export async function importMediaFromDirectory(directory = paths.imageDir) {
	const db = getDb();
	if (!existsSync(directory)) return { added: 0, skipped: 0 };

	const entries = await readdir(directory, { withFileTypes: true });
	const files = entries
		.filter((entry) => entry.isFile() && isSupportedFileName(entry.name))
		.map((entry) => entry.name)
		.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

	let added = 0;
	let skipped = 0;
	let position = nextPosition();

	for (const fileName of files) {
		const sourceName = fileName;
		const existing = db.query('SELECT id FROM media WHERE source_name = ? LIMIT 1').get(sourceName) as { id: string } | null;
		if (existing) {
			skipped += 1;
			continue;
		}

		const extension = path.extname(fileName).toLowerCase();
		const kind = kindForExtension(extension);
		if (!kind) continue;

		const sourcePath = path.join(directory, fileName);
		const id = randomUUID();
		const storageName = `${id}${extension}`;
		const storagePath = path.join(paths.mediaDir, storageName);
		const dimensions = await findDimensions(sourcePath, extension, kind);

		await copyFile(sourcePath, storagePath);
		await insertMedia({
			id,
			kind,
			storageName,
			alt: `${kind === 'image' ? 'Ảnh' : 'Video'} ${String(position + 1).padStart(2, '0')}`,
			width: dimensions.width,
			height: dimensions.height,
			position,
			sourceName
		});

		position += 1;
		added += 1;
	}

	return { added, skipped };
}

export async function ensureMediaSeed() {
	const seeded = getSetting('media_seeded');
	if (seeded) return;

	await importMediaFromDirectory(paths.imageDir);
	setSetting('media_seeded', '1');
}

export async function listPublicMedia() {
	await ensureMediaSeed();
	const rows = getDb().query(`
		SELECT * FROM media
		WHERE visible = 1
		ORDER BY position ASC, created_at ASC, id ASC
	`).all() as MediaRow[];

	return rows.map(toPublicItem);
}

export async function listAllMedia() {
	await ensureMediaSeed();
	const rows = getDb().query(`
		SELECT * FROM media
		ORDER BY position ASC, created_at ASC, id ASC
	`).all() as MediaRow[];

	return rows.map(toAdminItem);
}

export async function getMediaRowById(id: string) {
	await ensureMediaSeed();
	return getDb().query('SELECT * FROM media WHERE id = ?').get(id) as MediaRow | null;
}

export async function createMediaFromUpload(file: File, alt?: string) {
	const extension = path.extname(file.name || '').toLowerCase();
	const kind = kindForExtension(extension);

	if (!kind || !isSupportedFileName(file.name || '')) {
		throw new Error('Định dạng file không được hỗ trợ.');
	}
	if (file.size <= 0) {
		throw new Error('File rỗng.');
	}
	if (file.size > maxUploadBytes) {
		throw new Error('File vượt quá giới hạn 300MB.');
	}

	const id = randomUUID();
	const storageName = `${id}${extension}`;
	const storagePath = path.join(paths.mediaDir, storageName);
	const position = nextPosition();

	await writeFile(storagePath, Buffer.from(await file.arrayBuffer()));
	const dimensions = await findDimensions(storagePath, extension, kind);

	const trimmedAlt = alt?.trim();
	await insertMedia({
		id,
		kind,
		storageName,
		alt: trimmedAlt || `${kind === 'image' ? 'Ảnh' : 'Video'} upload`,
		width: dimensions.width,
		height: dimensions.height,
		position,
		sourceName: file.name ? `upload:${file.name}` : null
	});

	const row = await getMediaRowById(id);
	if (!row) throw new Error('Không thể lưu media.');
	return toAdminItem(row);
}

export async function setMediaVisible(id: string, visible: boolean) {
	const result = getDb().query('UPDATE media SET visible = ?, updated_at = ? WHERE id = ?').run(visible ? 1 : 0, nowIso(), id);
	return result.changes > 0;
}

export async function updateMediaAlt(id: string, alt: string) {
	const trimmed = alt.trim();
	if (!trimmed) return false;
	const result = getDb().query('UPDATE media SET alt = ?, updated_at = ? WHERE id = ?').run(trimmed, nowIso(), id);
	return result.changes > 0;
}

export async function deleteMedia(id: string) {
	const row = await getMediaRowById(id);
	if (!row) return false;

	const storagePath = path.join(paths.mediaDir, row.storage_name);
	if (existsSync(storagePath)) {
		await unlink(storagePath).catch(() => undefined);
	}

	getDb().query('DELETE FROM media WHERE id = ?').run(id);
	return true;
}

export async function selectBackdropMedia(settings: BackdropSettings): Promise<MediaItem[]> {
	if (!settings.enabled) return [];

	await ensureMediaSeed();
	const db = getDb();
	const limit = settings.count;
	let rows: MediaRow[] = [];

	if (settings.source === 'manual' && settings.selectedIds.length > 0) {
		const ids = settings.selectedIds.slice(0, 200);
		const placeholders = ids.map(() => '?').join(', ');
		rows = db.query(`
			SELECT * FROM media
			WHERE kind = 'image' AND visible = 1 AND id IN (${placeholders})
			ORDER BY position ASC, created_at ASC
			LIMIT ?
		`).all(...ids, limit) as MediaRow[];
	} else if (settings.source === 'top') {
		rows = db.query(`
			SELECT * FROM media
			WHERE kind = 'image' AND visible = 1
			ORDER BY views DESC, position ASC
			LIMIT ?
		`).all(limit) as MediaRow[];
	} else if (settings.source === 'random') {
		rows = db.query(`
			SELECT * FROM media
			WHERE kind = 'image' AND visible = 1
			ORDER BY RANDOM()
			LIMIT ?
		`).all(limit) as MediaRow[];
	} else {
		rows = db.query(`
			SELECT * FROM media
			WHERE kind = 'image' AND visible = 1
			ORDER BY position ASC, created_at ASC
			LIMIT ?
		`).all(limit) as MediaRow[];
	}

	return rows.map(toPublicItem);
}
