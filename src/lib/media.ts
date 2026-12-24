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
