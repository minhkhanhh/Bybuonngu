import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = path.join(root, 'Image');
const targetDir = path.join(root, 'static', 'media');
const manifestPath = path.join(root, 'src', 'lib', 'media-manifest.ts');

const imageExtensions = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp']);
const videoExtensions = new Set(['.mp4', '.mov', '.m4v', '.webm']);
const supportedExtensions = new Set([...imageExtensions, ...videoExtensions]);

const containerBoxes = new Set(['moov', 'trak', 'mdia', 'minf', 'stbl', 'edts', 'dinf', 'udta']);

interface Dimensions {
	width: number;
	height: number;
}

interface MediaItem extends Dimensions {
	id: string;
	kind: 'image' | 'video';
	src: string;
	alt: string;
}

function readBoxSize(buffer: Buffer, offset: number, end: number) {
	if (offset + 8 > end) return null;

	let size = buffer.readUInt32BE(offset);
	let headerSize = 8;

	if (size === 1) {
		if (offset + 16 > end) return null;
		size = Number(buffer.readBigUInt64BE(offset + 8));
		headerSize = 16;
	} else if (size === 0) {
		size = end - offset;
	}

	if (size < headerSize || offset + size > end) return null;

	return { size, headerSize };
}

function findVideoDimensions(buffer: Buffer): Dimensions | null {
	const candidates: Dimensions[] = [];

	function walk(start: number, end: number) {
		let offset = start;

		while (offset + 8 <= end) {
			const box = readBoxSize(buffer, offset, end);
			if (!box) break;

			const type = buffer.toString('ascii', offset + 4, offset + 8);
			const boxEnd = offset + box.size;

			if (type === 'tkhd' && box.size >= 8) {
				const width = buffer.readUInt32BE(boxEnd - 8) / 65536;
				const height = buffer.readUInt32BE(boxEnd - 4) / 65536;

				if (width > 0 && height > 0) {
					candidates.push({ width: Math.round(width), height: Math.round(height) });
				}
			}

			if (containerBoxes.has(type)) {
				walk(offset + box.headerSize, boxEnd);
			}

			offset = boxEnd;
		}
	}

	walk(0, buffer.length);

	return candidates.sort((a, b) => b.width * b.height - a.width * a.height)[0] ?? null;
}

function findImageDimensions(buffer: Buffer, extension: string): Dimensions | null {
	if (extension === '.jpg' || extension === '.jpeg') {
		if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) return null;

		let offset = 2;
		const startOfFrameMarkers = new Set([
			0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf
		]);

		while (offset + 9 < buffer.length) {
			if (buffer[offset] !== 0xff) {
				offset += 1;
				continue;
			}

			while (buffer[offset] === 0xff) offset += 1;
			const marker = buffer[offset];
			offset += 1;

			if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;

			const segmentLength = buffer.readUInt16BE(offset);
			if (segmentLength < 2) return null;

			if (startOfFrameMarkers.has(marker)) {
				return {
					height: buffer.readUInt16BE(offset + 3),
					width: buffer.readUInt16BE(offset + 5)
				};
			}

			offset += segmentLength;
		}

		return null;
	}

	if (extension === '.png') {
		if (buffer.length < 24) return null;
		return {
			width: buffer.readUInt32BE(16),
			height: buffer.readUInt32BE(20)
		};
	}

	if (extension === '.gif') {
		if (buffer.length < 10) return null;
		return {
			width: buffer.readUInt16LE(6),
			height: buffer.readUInt16LE(8)
		};
	}

	return null;
}

async function findDimensions(filePath: string, extension: string, kind: 'image' | 'video') {
	const buffer = await readFile(filePath);
	const dimensions = kind === 'image'
		? findImageDimensions(buffer, extension)
		: findVideoDimensions(buffer);

	return dimensions ?? (kind === 'image' ? { width: 1200, height: 1500 } : { width: 1080, height: 1920 });
}

async function main() {
	await mkdir(targetDir, { recursive: true });

	const entries = await readdir(sourceDir, { withFileTypes: true });
	const files = entries
		.filter((entry) => entry.isFile())
		.map((entry) => entry.name)
		.filter((name) => supportedExtensions.has(path.extname(name).toLowerCase()))
		.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

	const items: MediaItem[] = [];

	for (const [index, fileName] of files.entries()) {
		const extension = path.extname(fileName).toLowerCase();
		const kind = imageExtensions.has(extension) ? 'image' : 'video';
		const sourcePath = path.join(sourceDir, fileName);
		const targetPath = path.join(targetDir, fileName);
		const dimensions = await findDimensions(sourcePath, extension, kind);
		const label = `${kind === 'image' ? 'Ảnh' : 'Video'} Bybuonngu ${String(index + 1).padStart(2, '0')}`;

		await copyFile(sourcePath, targetPath);

		items.push({
			id: path.basename(fileName, extension),
			kind,
			src: `/media/${encodeURIComponent(fileName)}`,
			alt: label,
			...dimensions
		});
	}

	const manifest = `export type MediaKind = 'image' | 'video';

export interface MediaItem extends MediaDimensions {
	id: string;
	kind: MediaKind;
	src: string;
	alt: string;
}

export interface MediaDimensions {
	width: number;
	height: number;
}

export const mediaItems: MediaItem[] = ${JSON.stringify(items, null, '\t')};
`;

	await writeFile(manifestPath, manifest, 'utf8');
	console.log(`Synced ${items.length} media files to static/media and generated src/lib/media-manifest.ts`);
}

await main();
