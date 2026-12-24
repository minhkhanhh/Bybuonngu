import { createHash, randomUUID } from 'node:crypto';
import type { RequestEvent } from '@sveltejs/kit';
import { getDb, nowIso } from './db';

export const SESSION_COOKIE = 'bydashboard_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface DashboardUser {
	id: number;
	username: string;
}

function hashToken(token: string) {
	return createHash('sha256').update(token).digest('hex');
}

interface AdminRow {
	id: number;
	username: string;
	password_hash: string;
}

export async function ensureAdminSeed() {
	const db = getDb();
	const count = db.query('SELECT COUNT(*) AS count FROM admin_users').get() as { count: number };
	if (count.count > 0) return true;

	const password = process.env.DASHBOARD_PASSWORD?.trim();
	if (!password) return false;

	const passwordHash = await Bun.password.hash(password);
	db.query('INSERT INTO admin_users (username, password_hash, created_at) VALUES (?, ?, ?)').run('admin', passwordHash, nowIso());
	return true;
}

export async function getAdminCredentials(username = 'admin') {
	await ensureAdminSeed();
	return getDb().query('SELECT id, username, password_hash FROM admin_users WHERE username = ?').get(username) as AdminRow | null;
}

export async function getSessionUser(event: RequestEvent): Promise<DashboardUser | null> {
	const token = event.cookies.get(SESSION_COOKIE);
	if (!token) return null;

	const row = getDb().query(`
		SELECT admin_users.id, admin_users.username
		FROM sessions
		JOIN admin_users ON admin_users.id = sessions.user_id
		WHERE sessions.token_hash = ? AND sessions.expires_at > ?
	`).get(hashToken(token), nowIso()) as DashboardUser | null;

	return row ?? null;
}

export async function requireDashboard(event: RequestEvent) {
	return getSessionUser(event);
}

export async function createSession(event: RequestEvent, userId: number) {
	const token = randomUUID();
	const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();

	getDb().query('INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)').run(
		hashToken(token),
		userId,
		nowIso(),
		expiresAt
	);

	event.cookies.set(SESSION_COOKIE, token, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure: event.url.protocol === 'https:',
		maxAge: Math.floor(SESSION_TTL_MS / 1000)
	});
}

export async function destroySession(event: RequestEvent) {
	const token = event.cookies.get(SESSION_COOKIE);
	if (token) {
		getDb().query('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
	}

	event.cookies.delete(SESSION_COOKIE, { path: '/' });
}

export async function destroyAllSessions() {
	getDb().query('DELETE FROM sessions').run();
}
