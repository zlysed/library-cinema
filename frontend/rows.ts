import type { Game, Row } from './types';

const ROW_LIMIT = 40;
const MIN_ROW = 3;
const HALF_YEAR = 182 * 86400;

type Titles = Record<'continue' | 'favorites' | 'installed' | 'rediscover' | 'unplayed', string>;

/** Sorts the library into rows. Small rows are dropped unless they are the user's own picks. */
export function buildRows(lib: { all: Game[]; favorites: Game[]; collections: Row[] }, titles: Titles, now = Date.now() / 1000): Row[] {
	const recent = lib.all.filter((g) => g.lastPlayed > 0).sort((a, b) => b.lastPlayed - a.lastPlayed);
	const byTime = [...lib.all].sort((a, b) => b.minutes - a.minutes);
	const rows: Row[] = [
		{ id: 'continue', title: titles.continue, games: recent.slice(0, 20) },
		{ id: 'favorites', title: titles.favorites, games: lib.favorites },
		{ id: 'installed', title: titles.installed, games: lib.all.filter((g) => g.installed).sort((a, b) => b.lastPlayed - a.lastPlayed) },
		...lib.collections,
		{ id: 'rediscover', title: titles.rediscover, games: byTime.filter((g) => g.minutes >= 120 && g.lastPlayed > 0 && now - g.lastPlayed > HALF_YEAR) },
		{ id: 'unplayed', title: titles.unplayed, games: lib.all.filter((g) => g.minutes === 0 && !g.lastPlayed && !g.shortcut) },
	];
	const own = new Set(['continue', 'favorites', ...lib.collections.map((c) => c.id)]);
	return rows
		.filter((r) => r.games.length >= (own.has(r.id) ? 1 : MIN_ROW))
		.map((r) => ({ ...r, games: r.games.slice(0, ROW_LIMIT) }));
}

export function searchGames(games: Game[], query: string): Game[] {
	const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
	const words = fold(query).split(/\s+/).filter(Boolean);
	return games.filter((g) => words.every((w) => fold(g.name).includes(w)));
}
