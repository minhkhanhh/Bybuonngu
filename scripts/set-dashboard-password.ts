import { getDb, nowIso } from '../src/lib/server/db';

const password = process.argv[2] ?? process.env.DASHBOARD_PASSWORD;

if (!password) {
	console.error('Usage: bun run dashboard:password -- <new-password>');
	process.exit(1);
}

if (password.length < 8) {
	console.error('Password must be at least 8 characters.');
	process.exit(1);
}

const passwordHash = await Bun.password.hash(password);
const db = getDb();
const existing = db.query('SELECT id FROM admin_users WHERE username = ?').get('admin') as { id: number } | null;

if (existing) {
	db.query('UPDATE admin_users SET password_hash = ?, created_at = ? WHERE id = ?').run(passwordHash, nowIso(), existing.id);
} else {
	db.query('INSERT INTO admin_users (username, password_hash, created_at) VALUES (?, ?, ?)').run('admin', passwordHash, nowIso());
}

console.log('Dashboard password updated.');
