import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildRows, searchGames } from '../frontend/rows.ts';

const now = 1_800_000_000;
const day = 86400;
const game = (appid: number, over = {}) => ({ appid, name: `Game ${appid}`, images: [], installed: false, minutes: 0, lastPlayed: 0, shortcut: false, ...over });
const titles = { continue: 'c', favorites: 'f', installed: 'i', rediscover: 'r', unplayed: 'u' };
const row = (rows: ReturnType<typeof buildRows>, id: string) => rows.find((r) => r.id === id)?.games.map((g) => g.appid);

test('continue playing is sorted by most recent', () => {
	const all = [game(1, { lastPlayed: now - 5 * day }), game(2, { lastPlayed: now - day }), game(3)];
	assert.deepEqual(row(buildRows({ all, favorites: [], collections: [] }, titles, now), 'continue'), [2, 1]);
});

test('rediscover only has long-played games untouched for half a year', () => {
	const old = { minutes: 500, lastPlayed: now - 300 * day };
	const all = [game(1, old), game(2, old), game(3, old), game(4, { minutes: 900, lastPlayed: now - day }), game(5, { minutes: 10, lastPlayed: now - 300 * day })];
	assert.deepEqual(row(buildRows({ all, favorites: [], collections: [] }, titles, now), 'rediscover'), [1, 2, 3]);
});

test('empty and tiny automatic rows are dropped, own collections are kept', () => {
	const all = [game(1), game(2)];
	const rows = buildRows({ all, favorites: [], collections: [{ id: 'uc-x', title: 'Mine', games: [all[0]] }, { id: 'uc-y', title: 'Empty', games: [] }] }, titles, now);
	assert.deepEqual(rows.map((r) => r.id), ['uc-x']);
});

test('rows are capped and an empty library gives no rows', () => {
	const all = Array.from({ length: 200 }, (_, i) => game(i + 1));
	assert.equal(row(buildRows({ all, favorites: [], collections: [] }, titles, now), 'unplayed')?.length, 40);
	assert.deepEqual(buildRows({ all: [], favorites: [], collections: [] }, titles, now), []);
});

test('search ignores case, accents and word order', () => {
	const all = [game(1, { name: 'Pokémon Édition' }), game(2, { name: 'Portal 2' })];
	assert.deepEqual(searchGames(all, 'edition POKE').map((g) => g.appid), [1]);
	assert.deepEqual(searchGames(all, 'nothing'), []);
});
