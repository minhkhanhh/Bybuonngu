export type MediaKind = 'image' | 'video';

export interface MediaItem {
	id: string;
	kind: MediaKind;
	src: string;
	alt: string;
	width: number;
	height: number;
}

export interface AdminMediaItem extends MediaItem {
	visible: boolean;
	views: number;
	position: number;
	sourceName: string | null;
	createdAt: string;
	updatedAt: string;
}

export interface TopMediaItem extends MediaItem {
	views: number;
}

export type BackdropSource = 'top' | 'all' | 'random' | 'manual';

export interface BackdropSettings {
	enabled: boolean;
	source: BackdropSource;
	count: number;
	opacity: number;
	blur: number;
	columns: number;
	selectedIds: string[];
}

export const defaultBackdropSettings: BackdropSettings = {
	enabled: true,
	source: 'top',
	count: 24,
	opacity: 0.14,
	blur: 18,
	columns: 6,
	selectedIds: []
};

export type GalleryLayout = 'grid' | 'filmstrip';
export type GallerySwapMode = 'none' | 'continuous' | 'random';
export type GalleryMediaFilter = 'images' | 'all';

export interface GallerySettings {
	layout: GalleryLayout;
	swapMode: GallerySwapMode;
	intervalSec: number;
	filmstripSpeedSec: number;
	filmstripRows: number;
	filmstripMedia: GalleryMediaFilter;
}

export const defaultGallerySettings: GallerySettings = {
	layout: 'grid',
	swapMode: 'none',
	intervalSec: 8,
	filmstripSpeedSec: 45,
	filmstripRows: 3,
	filmstripMedia: 'images'
};
