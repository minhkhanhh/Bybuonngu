import {
	applyGalleryOrder,
	getGalleryOrder,
	getGallerySettings,
	listPublicMedia
} from '../lib/server/media-store';
import { getTftProfile } from '../lib/server/tft';

export const load = async () => {
	const [mediaItems, tft] = await Promise.all([listPublicMedia(), getTftProfile()]);
	const gallery = getGallerySettings();

	return {
		mediaItems: applyGalleryOrder(mediaItems, getGalleryOrder()),
		gallery,
		tft
	};
};
