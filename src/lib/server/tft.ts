import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { paths } from './db';
import {
	profileIconUrl,
	setLabel,
	TFT_PLAYER,
	type TftAugmentRef,
	type TftItemRef,
	type TftLpPoint,
	type TftMatch,
	type TftProfile,
	type TftSetRating,
	type TftTraitRef,
	type TftUnitRef,
	type TftUnitStat
} from '../tft';

const PROFILE_URL = `https://api.metatft.com/public/profile/lookup_by_riotid/${TFT_PLAYER.region}/${encodeURIComponent('Bybuonnguu')}/${encodeURIComponent('17111')}?source=full_profile`;
const LOOKUP_BASE = 'https://data.metatft.com/lookups';
const FETCH_HEADERS = {
	'User-Agent':
		'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36',
	Origin: 'https://www.metatft.com',
	Referer: 'https://www.metatft.com/'
};
const PROFILE_TTL_MS = 10 * 60 * 1000;
const LOOKUP_TTL_MS = 24 * 60 * 60 * 1000;

interface RawUnit {
	character_id?: string;
	tier?: number;
	itemNames?: string[];
}

interface RawMatch {
	placement?: number;
	riot_match_id?: string;
	match_timestamp?: number;
	queue_id?: number;
	tft_set?: string;
	patch?: string;
	game_duration?: number;
	avg_rating?: string;
	summary?: {
		level?: number;
		last_round?: number;
		total_damage_to_players?: number;
		players_eliminated?: number;
		units?: RawUnit[];
		augments?: unknown[];
		traits?: string[];
		player_rating?: string;
		player_rating_numeric?: number;
	};
}

interface RawProfile {
	summoner?: {
		riot_id?: string;
		profile_icon_id?: number;
		summoner_level?: number;
	};
	ranked?: {
		num_games?: number;
		rating_text?: string;
		rating_numeric?: number;
		peak_rating?: string;
		peak_rating_numeric?: number;
	};
	rating_history?: Record<string, Record<string, {
		num_games?: number;
		rating_text?: string;
		rating_numeric?: number;
		peak_rating?: string;
		peak_rating_numeric?: number;
	}>>;
	ranked_rating_changes?: {
		num_games?: number;
		rating_text?: string;
		rating_numeric?: number;
		tft_set_name?: string;
		queue_id?: number;
	}[];
	matches?: RawMatch[];
	server_rank?: { rank?: number; total?: number };
	ranked_season_stats?: Record<string, { total?: number; placements?: number[] }>;
}

interface Lookups {
	units: Map<string, { name: string; cost: number | null }>;
	traits: Map<string, string>;
	items: Map<string, string>;
	augments: Map<string, string>;
}

let profileCache: { at: number; data: RawProfile } | null = null;
let profileInflight: Promise<RawProfile | null> | null = null;
const lookupCache = new Map<string, { at: number; data: Lookups }>();
const lookupDiskDir = path.join(paths.dataDir, 'tft');

async function fetchJson(url: string, timeoutMs = 30000): Promise<unknown> {
	const res = await fetch(url, {
		headers: FETCH_HEADERS,
		signal: AbortSignal.timeout(timeoutMs)
	});
	if (!res.ok) throw new Error(`MetaTFT fetch failed: ${res.status} ${url}`);
	return res.json();
}

async function getProfile(): Promise<RawProfile | null> {
	if (profileCache && Date.now() - profileCache.at < PROFILE_TTL_MS) {
		return profileCache.data;
	}
	if (profileInflight) return profileInflight;

	profileInflight = (async () => {
		try {
			const data = (await fetchJson(PROFILE_URL, 45000)) as RawProfile;
			profileCache = { at: Date.now(), data };
			return data;
		} catch (error) {
			console.error('[tft] profile fetch failed:', error);
			return profileCache?.data ?? null;
		} finally {
			profileInflight = null;
		}
	})();

	return profileInflight;
}

function currentSetName(profile: RawProfile): string {
	const counts = new Map<string, number>();
	for (const m of profile.matches ?? []) {
		const tftSet = m.tft_set;
		if (tftSet) counts.set(tftSet, (counts.get(tftSet) ?? 0) + 1);
	}
	let best = 'TFTSet19';
	let bestCount = -1;
	for (const [set, count] of counts) {
		if (count > bestCount) {
			best = set;
			bestCount = count;
		}
	}
	return best;
}

async function getLookups(setName: string): Promise<Lookups | null> {
	const cached = lookupCache.get(setName);
	if (cached && Date.now() - cached.at < LOOKUP_TTL_MS) return cached.data;

	const diskPath = path.join(lookupDiskDir, `${setName}_en_us.json`);
	try {
		const raw = await readFile(diskPath, 'utf8');
		const stat = await import('node:fs/promises').then((fs) => fs.stat(diskPath));
		if (Date.now() - stat.mtimeMs < LOOKUP_TTL_MS) {
			const data = buildLookups(JSON.parse(raw));
			lookupCache.set(setName, { at: stat.mtimeMs, data });
			return data;
		}
	} catch {
		// no disk cache
	}

	try {
		const url = `${LOOKUP_BASE}/${setName}_latest_en_us.json`;
		const raw = (await fetchJson(url, 60000)) as Record<string, unknown[]>;
		const data = buildLookups(raw);
		lookupCache.set(setName, { at: Date.now(), data });
		await mkdir(lookupDiskDir, { recursive: true });
		await writeFile(diskPath, JSON.stringify(raw));
		return data;
	} catch (error) {
		console.error('[tft] lookup fetch failed:', error);
		return null;
	}
}

function buildLookups(raw: Record<string, unknown[]>): Lookups {
	const units = new Map<string, { name: string; cost: number | null }>();
	for (const u of (raw.units ?? []) as { apiName?: string; name?: string; cost?: number }[]) {
		if (u.apiName && u.name) units.set(u.apiName, { name: u.name, cost: u.cost ?? null });
	}
	const traits = new Map<string, string>();
	for (const t of (raw.traits ?? []) as { apiName?: string; name?: string }[]) {
		if (t.apiName && t.name) traits.set(t.apiName, t.name);
	}
	const items = new Map<string, string>();
	for (const i of (raw.items ?? []) as { apiName?: string; name?: string }[]) {
		if (i.apiName && i.name) items.set(i.apiName, i.name);
	}
	const augments = new Map<string, string>();
	for (const a of (raw.augments ?? []) as { apiName?: string; name?: string }[]) {
		if (a.apiName && a.name) augments.set(a.apiName, a.name);
	}
	return { units, traits, items, augments };
}

function fallbackName(apiName: string): string {
	let s = apiName.replace(/^(DA|TFT|DT|Set)\d*_?/i, '');
	s = s.replace(/_Indie$|_Cougar$|_Support$|_Carry$/i, '');
	s = s.replace(/\d+$/, '');
	s = s.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/_/g, ' ').trim();
	return s || apiName;
}

function lookupUnit(lookups: Lookups | null, apiName: string) {
	const hit = lookups?.units.get(apiName);
	return { name: hit?.name ?? fallbackName(apiName), cost: hit?.cost ?? null };
}

function lookupName(map: Map<string, string> | undefined, apiName: string): string {
	return map?.get(apiName) ?? fallbackName(apiName);
}

function transformUnits(raw: RawUnit[] | undefined, lookups: Lookups | null): TftUnitRef[] {
	return (raw ?? [])
		.filter((u) => u.character_id)
		.map((u) => {
			const apiName = u.character_id as string;
			const info = lookupUnit(lookups, apiName);
			const items: TftItemRef[] = (u.itemNames ?? [])
				.filter(Boolean)
				.map((itemApi) => ({ apiName: itemApi, name: lookupName(lookups?.items, itemApi) }));
			return {
				apiName,
				name: info.name,
				cost: info.cost,
				stars: Math.min(3, Math.max(1, u.tier ?? 1)),
				items
			};
		});
}

function transformTraits(raw: string[] | undefined, lookups: Lookups | null): TftTraitRef[] {
	return (raw ?? []).map((trait) => {
		const match = trait.match(/^(.*)_(\d+)$/);
		const base = match ? match[1] : trait;
		const breakpoint = match ? Number(match[2]) : null;
		return {
			apiName: base,
			name: lookupName(lookups?.traits, base),
			breakpoint
		};
	});
}

function augmentApiName(entry: unknown): string | null {
	if (typeof entry === 'string') return entry;
	if (entry && typeof entry === 'object') {
		const e = entry as Record<string, unknown>;
		const v = e.apiName ?? e.api_name ?? e.id ?? e.name;
		return typeof v === 'string' ? v : null;
	}
	return null;
}

function transformAugments(raw: unknown[] | undefined, lookups: Lookups | null): TftAugmentRef[] {
	const out: TftAugmentRef[] = [];
	for (const entry of raw ?? []) {
		const apiName = augmentApiName(entry);
		if (!apiName) continue;
		out.push({ apiName, name: lookupName(lookups?.augments, apiName) });
	}
	return out;
}

function lpSnapshots(profile: RawProfile, currentSet: string) {
	const changes = (profile.ranked_rating_changes ?? []).filter(
		(c) => c.queue_id === 1100 && (!c.tft_set_name || c.tft_set_name === currentSet)
	);
	return changes;
}

function transformMatches(
	profile: RawProfile,
	lookups: Lookups | null,
	currentSet: string
): TftMatch[] {
	const snapshots = lpSnapshots(profile, currentSet);
	let rankedIndex = 0;
	const sorted = [...(profile.matches ?? [])].sort(
		(a, b) => (b.match_timestamp ?? 0) - (a.match_timestamp ?? 0)
	);

	return sorted
		.map((m) => {
			const summary = m.summary ?? {};
			const isRanked = m.queue_id === 1100;
			let lpAfter: number | null = null;
			let lpDelta: number | null = null;
			let ratingText: string | null = null;

			if (isRanked && rankedIndex < snapshots.length) {
				const snap = snapshots[rankedIndex];
				const next = snapshots[rankedIndex + 1];
				lpAfter = snap.rating_numeric ?? null;
				ratingText = snap.rating_text ?? null;
				if (snap.rating_numeric != null && next?.rating_numeric != null) {
					lpDelta = snap.rating_numeric - next.rating_numeric;
				}
				rankedIndex += 1;
			}

			return {
				id: m.riot_match_id ?? `${m.match_timestamp ?? 0}`,
				placement: m.placement ?? 0,
				timestamp: m.match_timestamp ?? 0,
				queueId: m.queue_id ?? 0,
				patch: m.patch ?? '',
				durationSec: m.game_duration ?? 0,
				lastRound: summary.last_round ?? null,
				level: summary.level ?? null,
				damage: summary.total_damage_to_players ?? null,
				eliminations: summary.players_eliminated ?? null,
				lpAfter,
				lpDelta,
				ratingText,
				units: transformUnits(summary.units, lookups),
				traits: transformTraits(summary.traits, lookups),
				augments: transformAugments(summary.augments, lookups)
			} satisfies TftMatch;
		})
		.sort((a, b) => b.timestamp - a.timestamp);
}

function buildStats(profile: RawProfile, matches: TftMatch[]) {
	const season = profile.ranked_season_stats?.['1100'];
	if (season?.placements?.length) {
		const dist = season.placements.slice(0, 8);
		const games = dist.reduce((a, b) => a + b, 0) || season.total || 0;
		if (games > 0) {
			const avgPlace = dist.reduce((sum, count, i) => sum + (i + 1) * count, 0) / games;
			const top4 = dist.slice(0, 4).reduce((a, b) => a + b, 0) / games;
			const win = dist[0] / games;
			return { games, avgPlace, top4Rate: top4, winRate: win };
		}
	}
	const ranked = matches.filter((m) => m.queueId === 1100 && m.placement > 0);
	const games = ranked.length;
	if (!games) return { games: 0, avgPlace: 0, top4Rate: 0, winRate: 0 };
	return {
		games,
		avgPlace: ranked.reduce((s, m) => s + m.placement, 0) / games,
		top4Rate: ranked.filter((m) => m.placement <= 4).length / games,
		winRate: ranked.filter((m) => m.placement === 1).length / games
	};
}

function buildSets(profile: RawProfile, currentSet: string): TftSetRating[] {
	const sets: TftSetRating[] = [];
	const history = profile.rating_history ?? {};

	const current = profile.ranked;
	if (current?.rating_text || current?.num_games) {
		sets.push({
			set: currentSet,
			label: setLabel(currentSet),
			numGames: current.num_games ?? 0,
			ratingText: current.rating_text ?? null,
			ratingNumeric: current.rating_numeric ?? null,
			peakText: current.peak_rating ?? null,
			isCurrent: true
		});
	}

	const others = Object.entries(history)
		.map(([set, queues]) => {
			const q = queues['1100'] ?? Object.values(queues)[0];
			return {
				set,
				label: setLabel(set),
				numGames: q?.num_games ?? 0,
				ratingText: q?.rating_text ?? null,
				ratingNumeric: q?.rating_numeric ?? null,
				peakText: q?.peak_rating ?? null,
				isCurrent: false
			} satisfies TftSetRating;
		})
		.filter((s) => s.set !== currentSet && (s.numGames > 0 || s.ratingText))
		.sort((a, b) => setNumber(b.set) - setNumber(a.set));

	return [...sets, ...others];
}

function setNumber(setName: string): number {
	const m = setName.match(/(\d+)/);
	return m ? Number(m[1]) : 0;
}

function buildLpHistory(profile: RawProfile, currentSet: string): TftLpPoint[] {
	const oldestFirst = lpSnapshots(profile, currentSet).slice().reverse();
	return oldestFirst.map((snap, index) => {
		const older = oldestFirst[index - 1];
		const delta =
			older?.rating_numeric != null && snap.rating_numeric != null
				? snap.rating_numeric - older.rating_numeric
				: null;
		return {
			lp: snap.rating_numeric ?? 0,
			delta,
			index
		};
	});
}

function buildUnitStats(matches: TftMatch[]): TftUnitStat[] {
	const stats = new Map<string, { games: number; placeSum: number; top4: number; wins: number; lp: number; name: string; cost: number | null }>();
	for (const match of matches) {
		if (match.queueId !== 1100 || match.placement <= 0) continue;
		for (const unit of match.units) {
			const entry = stats.get(unit.apiName) ?? {
				games: 0,
				placeSum: 0,
				top4: 0,
				wins: 0,
				lp: 0,
				name: unit.name,
				cost: unit.cost
			};
			entry.games += 1;
			entry.placeSum += match.placement;
			if (match.placement <= 4) entry.top4 += 1;
			if (match.placement === 1) entry.wins += 1;
			if (match.lpDelta != null) entry.lp += match.lpDelta;
			stats.set(unit.apiName, entry);
		}
	}
	return [...stats.entries()]
		.map(([apiName, s]) => ({
			apiName,
			name: s.name,
			cost: s.cost,
			games: s.games,
			avgPlace: s.placeSum / s.games,
			top4: s.top4 / s.games,
			win: s.wins / s.games,
			lpDelta: s.lp
		}))
		.sort((a, b) => b.games - a.games || a.avgPlace - b.avgPlace)
		.slice(0, 12);
}

export async function getTftProfile(): Promise<TftProfile | null> {
	try {
		const profile = await getProfile();
		if (!profile) return null;

		const currentSet = currentSetName(profile);
		const lookups = await getLookups(currentSet);
		const finalMatches = transformMatches(profile, lookups, currentSet);

		const summoner = profile.summoner ?? {};
		const ranked = profile.ranked ?? {};
		const [name, tagline] = (summoner.riot_id ?? TFT_PLAYER.riotId).split('#');

		return {
			player: {
				riotId: summoner.riot_id ?? TFT_PLAYER.riotId,
				name: name ?? TFT_PLAYER.riotId,
				tagline: tagline ?? '',
				level: summoner.summoner_level ?? null,
				profileIconUrl: profileIconUrl(summoner.profile_icon_id),
				rankText: ranked.rating_text ?? 'Unranked',
				rankNumeric: ranked.rating_numeric ?? null,
				peakText: ranked.peak_rating ?? null,
				numGames: ranked.num_games ?? 0,
				serverRank: profile.server_rank?.rank ?? null,
				serverTotal: profile.server_rank?.total ?? null,
				profileUrl: TFT_PLAYER.profileUrl
			},
			stats: buildStats(profile, finalMatches),
			sets: buildSets(profile, currentSet),
			lpHistory: buildLpHistory(profile, currentSet),
			unitStats: buildUnitStats(finalMatches),
			matches: finalMatches
		};
	} catch (error) {
		console.error('[tft] getTftProfile failed:', error);
		return null;
	}
}
