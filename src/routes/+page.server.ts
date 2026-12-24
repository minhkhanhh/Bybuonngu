import { listPublicMedia } from '../lib/server/media-store';

export const load = async () => {
	return {
		mediaItems: await listPublicMedia()
	};
};
