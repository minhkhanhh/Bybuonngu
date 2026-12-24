import { stat } from 'node:fs/promises';
import path from 'node:path';
import { error } from '@sveltejs/kit';
import { getSessionUser } from '../../../lib/server/auth';
import { paths } from '../../../lib/server/db';
import { getMediaRowById } from '../../../lib/server/media-store';

const contentTypes: Record<string, string> = {
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.png': 'image/png',
	'.gif': 'image/gif',
	'.webp': 'image/webp',
	'.mp4': 'video/mp4',
	'.mov': 'video/quicktime',
	'.m4v': 'video/x-m4v',
	'.webm': 'video/webm'
};

function contentType(fileName: string) {
	return contentTypes[path.extname(fileName).toLowerCase()] ?? 'application/octet-stream';
}

function parseRange(header: string | null, size: number) {
	if (!header) return null;
	const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
	if (!match) return null;

	const [, startRaw, endRaw] = match;
	let start = 0;
	let end = size - 1;

	if (startRaw === '' && endRaw !== '') {
		const suffix = Number(endRaw);
		if (!Number.isFinite(suffix) || suffix <= 0) return null;
		start = Math.max(0, size - suffix);
	} else {
		start = Number(startRaw);
		if (endRaw !== '') end = Math.min(Number(endRaw), size - 1);
	}

	if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= size || end < start) {
		return { invalid: true as const };
	}

	return { start, end };
}

export const GET = async (event) => {
	const id = event.params.id;
	const row = await getMediaRowById(id);
	if (!row) throw error(404, 'Not found');

	const sessionUser = await getSessionUser(event);
	if (row.visible !== 1 && !sessionUser) throw error(404, 'Not found');

	const storagePath = path.join(paths.mediaDir, row.storage_name);
	let size = 0;
	try {
		const info = await stat(storagePath);
		if (!info.isFile()) throw error(404, 'Not found');
		size = info.size;
	} catch {
		throw error(404, 'Not found');
	}

	const headers = new Headers({
		'content-type': contentType(row.storage_name),
		'accept-ranges': 'bytes',
		'cache-control': row.visible === 1 ? 'public, max-age=31536000, immutable' : 'private, no-store',
		'x-content-type-options': 'nosniff'
	});

	const file = Bun.file(storagePath);
	const range = parseRange(event.request.headers.get('range'), size);

	if (range && 'invalid' in range) {
		return new Response(null, {
			status: 416,
			headers: { 'content-range': `bytes */${size}` }
		});
	}

	if (range) {
		const length = range.end - range.start + 1;
		const sliced = file.slice(range.start, range.end + 1);
		return new Response(sliced.stream(), {
			status: 206,
			headers: {
				...Object.fromEntries(headers.entries()),
				'content-length': String(length),
				'content-range': `bytes ${range.start}-${range.end}/${size}`
			}
		});
	}

	return new Response(file.stream(), {
		headers: {
			...Object.fromEntries(headers.entries()),
			'content-length': String(size)
		}
	});
};
