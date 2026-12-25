import { fail, redirect, type Actions, type ServerLoad } from '@sveltejs/kit';
import { getDailyVisitors, getOverviewStats, getTopMedia } from '../../lib/server/analytics';
import {
	createSession,
	destroyAllSessions,
	destroySession,
	getAdminCredentials,
	getSessionUser,
	requireDashboard
} from '../../lib/server/auth';
import { getDb } from '../../lib/server/db';
import {
	createMediaFromUpload,
	deleteMedia,
	ensureMediaSeed,
	getBackdropSettings,
	getGalleryOrder,
	getGallerySettings,
	getTftEnabled,
	listAllMedia,
	listPublicMedia,
	sanitizeBackdropSettings,
	sanitizeGallerySettings,
	selectBackdropMedia,
	setBackdropSettings,
	setGalleryOrder,
	setGallerySettings,
	setMediaVisible,
	setTftEnabled,
	shuffleGalleryOrder,
	updateMediaAlt
} from '../../lib/server/media-store';

export const load: ServerLoad = async (event) => {
	const user = await getSessionUser(event);
	if (!user) {
		return { authed: false as const };
	}

	await ensureMediaSeed();
	const backdropSettings = getBackdropSettings();
	const [media, stats, dailyVisitors, topMedia, backdropItems, gallery, galleryOrder] = await Promise.all([
		listAllMedia(),
		getOverviewStats(),
		getDailyVisitors(30),
		getTopMedia(10),
		selectBackdropMedia(backdropSettings),
		Promise.resolve(getGallerySettings()),
		Promise.resolve(getGalleryOrder())
	]);

	return {
		authed: true as const,
		user,
		media,
		stats,
		dailyVisitors,
		topMedia,
		backdrop: {
			settings: backdropSettings,
			items: backdropItems
		},
		gallery,
		galleryOrderCount: galleryOrder.length,
		tftEnabled: getTftEnabled()
	};
};

export const actions: Actions = {
	login: async (event) => {
		const formData = await event.request.formData();
		const password = String(formData.get('password') ?? '');
		if (!password) return fail(400, { error: 'Nhập mật khẩu.', field: 'login' });

		const admin = await getAdminCredentials();
		if (!admin) return fail(400, { error: 'Chưa cấu hình mật khẩu dashboard.', field: 'login' });

		const ok = await Bun.password.verify(password, admin.password_hash);
		if (!ok) return fail(400, { error: 'Sai mật khẩu.', field: 'login' });

		await createSession(event, admin.id);
		throw redirect(303, '/bydashboard');
	},

	logout: async (event) => {
		await destroySession(event);
		throw redirect(303, '/bydashboard');
	},

	upload: async (event) => {
		const user = await requireDashboard(event);
		if (!user) return fail(401, { error: 'Unauthorized' });

		const formData = await event.request.formData();
		const files = formData.getAll('files').filter((file): file is File => file instanceof File && file.size > 0);
		if (files.length === 0) return fail(400, { error: 'Chọn ít nhất một file.' });
		if (files.length > 20) return fail(400, { error: 'Tối đa 20 file mỗi lần.' });

		const alt = String(formData.get('alt') ?? '').trim() || undefined;
		const errors: string[] = [];
		let uploaded = 0;

		for (const file of files) {
			try {
				await createMediaFromUpload(file, alt);
				uploaded += 1;
			} catch (cause) {
				errors.push(`${file.name || 'file'}: ${cause instanceof Error ? cause.message : 'Lỗi không xác định'}`);
			}
		}

		if (uploaded === 0) {
			return fail(400, { error: errors.join(' | ') || 'Upload thất bại.' });
		}

		const params = new URLSearchParams({ notice: 'uploaded' });
		if (errors.length > 0) params.set('error', errors.join(' | '));
		throw redirect(303, `/bydashboard?${params.toString()}`);
	},

	toggleVisibility: async (event) => {
		const user = await requireDashboard(event);
		if (!user) return fail(401, { error: 'Unauthorized' });

		const formData = await event.request.formData();
		const id = String(formData.get('id') ?? '');
		const visible = String(formData.get('visible') ?? '') === '1';
		if (!id) return fail(400, { error: 'Thiếu media.' });

		await setMediaVisible(id, visible);
		return { ok: true };
	},

	deleteMedia: async (event) => {
		const user = await requireDashboard(event);
		if (!user) return fail(401, { error: 'Unauthorized' });

		const formData = await event.request.formData();
		const id = String(formData.get('id') ?? '');
		if (!id) return fail(400, { error: 'Thiếu media.' });

		await deleteMedia(id);
		throw redirect(303, '/bydashboard?notice=deleted');
	},

	updateMedia: async (event) => {
		const user = await requireDashboard(event);
		if (!user) return fail(401, { error: 'Unauthorized' });

		const formData = await event.request.formData();
		const id = String(formData.get('id') ?? '');
		const alt = String(formData.get('alt') ?? '');
		if (!id) return fail(400, { error: 'Thiếu media.' });
		if (!alt.trim()) return fail(400, { error: 'Alt không được để trống.' });

		await updateMediaAlt(id, alt);
		throw redirect(303, '/bydashboard?notice=updated');
	},

	updateBackdrop: async (event) => {
		const user = await requireDashboard(event);
		if (!user) return fail(401, { error: 'Unauthorized' });

		const formData = await event.request.formData();
		const selectedIds = formData.getAll('selectedIds').map((value) => String(value));
		const settings = sanitizeBackdropSettings({
			enabled: formData.get('enabled') === 'on',
			source: String(formData.get('source') ?? 'top'),
			count: Number(formData.get('count') ?? 24),
			opacity: Number(formData.get('opacity') ?? 0.14),
			blur: Number(formData.get('blur') ?? 18),
			columns: Number(formData.get('columns') ?? 6),
			selectedIds
		});

		setBackdropSettings(settings);
		throw redirect(303, '/bydashboard?notice=backdrop');
	},

	updateGallery: async (event) => {
		const user = await requireDashboard(event);
		if (!user) return fail(401, { error: 'Unauthorized' });

		const formData = await event.request.formData();
		const settings = sanitizeGallerySettings({
			layout: String(formData.get('layout') ?? 'grid'),
			swapMode: String(formData.get('swapMode') ?? 'none'),
			intervalSec: Number(formData.get('intervalSec') ?? 8),
			filmstripSpeedSec: Number(formData.get('filmstripSpeedSec') ?? 45),
			filmstripRows: Number(formData.get('filmstripRows') ?? 3),
			filmstripMedia: String(formData.get('filmstripMedia') ?? 'images')
		});

		setGallerySettings(settings);
		throw redirect(303, '/bydashboard?notice=gallery');
	},

	toggleTft: async (event) => {
		const user = await requireDashboard(event);
		if (!user) return fail(401, { error: 'Unauthorized' });

		const formData = await event.request.formData();
		setTftEnabled(String(formData.get('enabled') ?? '') === '1');
		return { ok: true };
	},

	shuffleGallery: async (event) => {
		const user = await requireDashboard(event);
		if (!user) return fail(401, { error: 'Unauthorized' });

		const publicItems = await listPublicMedia();
		if (publicItems.length > 1) {
			setGalleryOrder(shuffleGalleryOrder(publicItems));
		}

		throw redirect(303, '/bydashboard?notice=shuffled');
	},

	changePassword: async (event) => {
		const user = await requireDashboard(event);
		if (!user) return fail(401, { error: 'Unauthorized' });

		const formData = await event.request.formData();
		const current = String(formData.get('current') ?? '');
		const next = String(formData.get('next') ?? '');
		const confirm = String(formData.get('confirm') ?? '');

		if (next !== confirm) return fail(400, { error: 'Mật khẩu mới không khớp.', field: 'password' });
		if (next.length < 8) return fail(400, { error: 'Mật khẩu mới cần ít nhất 8 ký tự.', field: 'password' });

		const admin = await getAdminCredentials();
		if (!admin) return fail(400, { error: 'Không tìm thấy tài khoản admin.', field: 'password' });

		const ok = await Bun.password.verify(current, admin.password_hash);
		if (!ok) return fail(400, { error: 'Mật khẩu hiện tại không đúng.', field: 'password' });

		const passwordHash = await Bun.password.hash(next);
		getDb().query('UPDATE admin_users SET password_hash = ? WHERE id = ?').run(passwordHash, admin.id);
		await destroyAllSessions();
		await destroySession(event);

		throw redirect(303, '/bydashboard');
	}
};
