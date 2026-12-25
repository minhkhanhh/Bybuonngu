import {
	applyGalleryOrder,
	getGalleryOrder,
	getGallerySettings,
	getTftEnabled,
	listPublicMedia
} from '../lib/server/media-store';
import { getTftProfile } from '../lib/server/tft';

export const load = async () => {
	const mediaItems = await listPublicMedia();
	const gallery = getGallerySettings();
	const tft = getTftEnabled() ? await getTftProfile() : null;

	return {
		mediaItems: applyGalleryOrder(mediaItems, getGalleryOrder()),
		gallery,
		tft
	};
};
