export const TFT_PLAYER = {
	riotId: 'Bybuonnguu#17111',
	region: 'VN2',
	serverLabel: 'VN',
	profileUrl: 'https://www.metatft.com/player/vn/Bybuonnguu-17111'
} as const;

export const TFT_CDN = 'https://cdn.metatft.com/file/metatft';

export type TftIconKind = 'champions' | 'items' | 'traits' | 'augments';

export interface TftUnitRef {
	apiName: string;
	name: string;
	cost: number | null;
	stars: number;
	items: TftItemRef[];
}

export interface TftItemRef {
	apiName: string;
	name: string;
}

export interface TftTraitRef {
	apiName: string;
	name: string;
	breakpoint: number | null;
}

export interface TftAugmentRef {
	apiName: string;
	name: string;
}

export interface TftMatch {
	id: string;
	placement: number;
	timestamp: number;
	queueId: number;
	patch: string;
	durationSec: number;
	lastRound: number | null;
	level: number | null;
	damage: number | null;
	eliminations: number | null;
	lpAfter: number | null;
	lpDelta: number | null;
	ratingText: string | null;
	units: TftUnitRef[];
	traits: TftTraitRef[];
	augments: TftAugmentRef[];
}

export interface TftSetRating {
	set: string;
	label: string;
	numGames: number;
	ratingText: string | null;
	ratingNumeric: number | null;
	peakText: string | null;
	isCurrent: boolean;
}

export interface TftLpPoint {
	lp: number;
	delta: number | null;
	index: number;
}

export interface TftUnitStat {
	apiName: string;
	name: string;
	cost: number | null;
	games: number;
	avgPlace: number;
	top4: number;
	win: number;
	lpDelta: number;
}

export interface TftProfile {
	player: {
		riotId: string;
		name: string;
		tagline: string;
		level: number | null;
		profileIconUrl: string;
		rankText: string;
		rankNumeric: number | null;
		peakText: string | null;
		numGames: number;
		serverRank: number | null;
		serverTotal: number | null;
		profileUrl: string;
	};
	stats: {
		games: number;
		avgPlace: number;
		top4Rate: number;
		winRate: number;
	};
	sets: TftSetRating[];
	lpHistory: TftLpPoint[];
	unitStats: TftUnitStat[];
	matches: TftMatch[];
}

export function tftIcon(kind: TftIconKind, apiName: string | null | undefined): string | null {
	if (!apiName) return null;
	return `${TFT_CDN}/${kind}/${apiName.toLowerCase()}.png`;
}

export function traitIconKey(apiName: string): string {
	return apiName.replace(/_\d+$/, '');
}

export function profileIconUrl(id: number | null | undefined): string {
	return `${TFT_CDN}/profileicons/profileicon${id ?? 'null'}.png`;
}

export function rankIconUrl(rank: string | null | undefined): string | null {
	if (!rank) return null;
	const key = rank.split(' ')[0].toLowerCase();
	return `${TFT_CDN}/ranks/${key}.png`;
}

export function formatDuration(totalSec: number | null | undefined): string {
	if (!totalSec || totalSec <= 0) return '';
	const m = Math.floor(totalSec / 60);
	const s = Math.floor(totalSec % 60);
	return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatRelativeTime(timestampMs: number, now = Date.now()): string {
	const diff = Math.max(0, now - timestampMs);
	const mins = Math.floor(diff / 60000);
	if (mins < 1) return 'vừa xong';
	if (mins < 60) return `${mins} phút trước`;
	const hours = Math.floor(mins / 60);
	if (hours < 24) return `${hours} giờ trước`;
	const days = Math.floor(hours / 24);
	if (days < 30) return `${days} ngày trước`;
	const months = Math.floor(days / 30);
	if (months < 12) return `${months} tháng trước`;
	return `${Math.floor(months / 12)} năm trước`;
}

export function roundLabel(lastRound: number | null | undefined): string | null {
	if (!lastRound || lastRound <= 0) return null;
	if (lastRound <= 4) return `1-${lastRound}`;
	const stage = 2 + Math.floor((lastRound - 5) / 7);
	const round = ((lastRound - 5) % 7) + 1;
	return `${stage}-${round}`;
}

const QUEUE_LABELS: Record<number, string> = {
	1090: 'Hyper Roll',
	1100: 'Ranked',
	1110: 'Double Up',
	1120: "Fortune's Favor",
	1130: 'Jamfest',
	1150: 'Arena'
};

export function queueLabel(queueId: number): string {
	return QUEUE_LABELS[queueId] ?? `Queue ${queueId}`;
}

export function setLabel(setName: string): string {
	const m = setName.match(/TFTSet(\d+)/i);
	return m ? `Set ${m[1]}` : setName;
}

export function placementClass(placement: number): string {
	if (placement === 1) return 'p1';
	if (placement <= 4) return 'top4';
	return 'bottom4';
}
