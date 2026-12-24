import { createHash } from 'node:crypto';
import type { RequestEvent } from '@sveltejs/kit';
import { dayKey, getDb, nowIso } from './db';
import type { TopMediaItem } from '../media';

export type AnalyticsEventType = 'visit' | 'media_view';

function visitorHash(event: RequestEvent) {
	let ip = 'unknown';
	try {
		ip = event.getClientAddress();
	} catch {
		ip = 'unknown';
	}

	const userAgent = event.request.headers.get('user-agent') ?? '';
	return createHash('sha256').update(`${ip}|${userAgent}|bybuonngu`).digest('hex');
}

function shiftDay(day: string, offset: number) {
	const [year, month, date] = day.split('-').map(Number);
	const shifted = new Date(year, (month ?? 1) - 1, date ?? 1);
	shifted.setDate(shifted.getDate() + offset);
	return dayKey(shifted);
}

export async function recordEvent(event: RequestEvent, input: { type: AnalyticsEventType; mediaId?: string | null }) {
	if (input.type !== 'visit' && input.type !== 'media_view') return false;

	const db = getDb();
	const mediaId = input.mediaId?.trim() || null;

	if (input.type === 'media_view') {
		if (!mediaId) return false;
		const media = db.query('SELECT visible FROM media WHERE id = ?').get(mediaId) as { visible: number } | null;
		if (!media || media.visible !== 1) return false;
	}

	db.query(`
		INSERT INTO analytics_events (type, media_id, visitor_hash, day, created_at)
		VALUES (?, ?, ?, ?, ?)
	`).run(input.type, mediaId, visitorHash(event), dayKey(), nowIso());

	if (input.type === 'media_view' && mediaId) {
		db.query('UPDATE media SET views = views + 1 WHERE id = ?').run(mediaId);
	}

	return true;
}

export async function getDailyVisitors(days = 30) {
	const db = getDb();
	const end = dayKey();
	const start = shiftDay(end, -(days - 1));

	const rows = db.query(`
		SELECT day, COUNT(DISTINCT visitor_hash) AS visitors
		FROM analytics_events
		WHERE type = 'visit' AND day BETWEEN ? AND ?
		GROUP BY day
	`).all(start, end) as { day: string; visitors: number }[];

	const counts = new Map(rows.map((row) => [row.day, row.visitors]));
	const result: { day: string; visitors: number }[] = [];

	for (let index = 0; index < days; index += 1) {
		const day = shiftDay(start, index);
		result.push({ day, visitors: counts.get(day) ?? 0 });
	}

	return result;
}

export async function getOverviewStats() {
	const db = getDb();
	const today = dayKey();
	const weekStart = shiftDay(today, -6);

	const media = db.query(`
		SELECT
			COUNT(*) AS total,
			SUM(CASE WHEN visible = 1 THEN 1 ELSE 0 END) AS visible,
			SUM(CASE WHEN visible = 0 THEN 1 ELSE 0 END) AS hidden,
			COALESCE(SUM(views), 0) AS views
		FROM media
	`).get() as { total: number; visible: number | null; hidden: number | null; views: number };

	const visitorsToday = db.query(`
		SELECT COUNT(DISTINCT visitor_hash) AS visitors
		FROM analytics_events
		WHERE type = 'visit' AND day = ?
	`).get(today) as { visitors: number };

	const visitorsWeek = db.query(`
		SELECT COUNT(DISTINCT visitor_hash) AS visitors
		FROM analytics_events
		WHERE type = 'visit' AND day >= ?
	`).get(weekStart) as { visitors: number };

	return {
		totalMedia: media.total,
		visibleMedia: media.visible ?? 0,
		hiddenMedia: media.hidden ?? 0,
		totalMediaViews: media.views,
		visitorsToday: visitorsToday.visitors,
		visitorsLast7Days: visitorsWeek.visitors
	};
}

export async function getTopMedia(limit = 10): Promise<TopMediaItem[]> {
	const rows = getDb().query(`
		SELECT id, kind, alt, width, height, views
		FROM media
		ORDER BY views DESC, position ASC
		LIMIT ?
	`).all(limit) as { id: string; kind: string; alt: string; width: number; height: number; views: number }[];

	return rows.map((row) => ({
		id: row.id,
		kind: row.kind as TopMediaItem['kind'],
		src: `/media/${row.id}`,
		alt: row.alt,
		width: row.width,
		height: row.height,
		views: row.views
	}));
}
