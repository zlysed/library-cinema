import { isPlayable, readDownload } from './downloads';
import { storeLanguage } from './i18n';
import type { Download, Game, Provider, StoreInfo } from './types';

declare const backend: { getStoreInfo(appid: number, language: string): Promise<string> };

const TRAILER_KEY = 'library-cinema:trailers';
const APP_GAME = 1;
const APP_DEMO = 8;
const APP_SHORTCUT = 1073741824;

const steam = () => window as any;
const absolute = (url: string) => new URL(url, location.origin).href;
const attempt = <T,>(fn: () => T, fallback: T): T => {
	try {
		return fn() ?? fallback;
	} catch (error) {
		console.warn('[Library Cinema]', error);
		return fallback;
	}
};

export const trailerSetting = {
	get: () => localStorage.getItem(TRAILER_KEY) !== 'off',
	set: (on: boolean) => localStorage.setItem(TRAILER_KEY, on ? 'on' : 'off'),
};

const openUrl = (url: string) => steam().SteamClient.URL.ExecuteSteamURL(url);
export const showLibrary = () => openUrl('steam://open/library');

function toGame(app: any): Game {
	return {
		appid: app.appid,
		name: app.display_name ?? '',
		images: attempt<string[]>(() => steam().appDetailsStore.GetHeaderImages(app, false), []).filter(Boolean).map(absolute),
		installed: isPlayable(app.local_per_client_data),
		minutes: app.minutes_playtime_forever ?? 0,
		lastPlayed: app.rt_last_time_played ?? 0,
		shortcut: app.app_type === APP_SHORTCUT,
	};
}

const progressAsked = new Map<number, number>();
const infoCache = new Map<number, Promise<StoreInfo | null>>();

async function loadInfo(game: Game): Promise<StoreInfo | null> {
	// Millennium already turns JSON text from the backend into an object.
	const reply: any = await backend.getStoreInfo(game.appid, storeLanguage);
	const data = (typeof reply === 'string' ? JSON.parse(reply || '{}') : reply)?.[game.appid]?.data;
	if (!data) return null;
	// The API returns HTML entities; let the parser turn them into plain text.
	const text = new DOMParser().parseFromString(data.short_description ?? '', 'text/html').body.textContent ?? '';
	return { description: text, trailer: data.movies?.[0]?.dash_h264 };
}

export const steamProvider: Provider = {
	getLibrary() {
		const store = steam().collectionStore;
		const games = new Map<number, Game>();
		for (const app of attempt<any[]>(() => steam().appStore.allApps, [])) {
			if (![APP_GAME, APP_DEMO, APP_SHORTCUT].includes(app.app_type)) continue;
			if (!app.visible_in_game_list || attempt(() => store.BIsHidden(app.appid), false)) continue;
			games.set(app.appid, toGame(app));
		}
		const pick = (apps: any[] | undefined) => (apps ?? []).map((a) => games.get(a.appid)).filter((g): g is Game => !!g);
		const collections = attempt<any[]>(() => store.userCollections, []);
		return {
			all: [...games.values()],
			favorites: pick(collections.find((c) => c.id === 'favorite')?.allApps),
			collections: collections
				.filter((c) => String(c.id).startsWith('uc-') || String(c.id).startsWith('from-tag-'))
				.map((c) => ({ id: String(c.id), title: c.displayName, games: pick(c.allApps) })),
		};
	},

	async getHero(game) {
		const app = steam().appStore.GetAppOverviewByAppID(game.appid);
		// The artwork paths only become available once Steam has loaded the game's details.
		await Promise.race([steam().appDetailsStore.RequestAppDetails(game.appid), new Promise((r) => setTimeout(r, 3000))]);
		const hero = attempt<string>(() => steam().appDetailsStore.GetHeroImage(app).strHeroURL, '');
		const logos = attempt<string[]>(() => steam().appDetailsStore.GetLogoImages(app).rgLogoImages, []);
		return { hero: hero ? absolute(hero) : undefined, logos: logos.filter(Boolean).map(absolute) };
	},

	getStoreInfo(game) {
		if (game.shortcut) return Promise.resolve(null);
		let info = infoCache.get(game.appid);
		if (!info) {
			info = loadInfo(game).catch((error) => {
				console.warn('[Library Cinema] store info failed', error);
				infoCache.delete(game.appid);
				return null;
			});
			infoCache.set(game.appid, info);
		}
		return info;
	},

	getAchievements(game) {
		if (game.shortcut) return null;
		return attempt(() => {
			const cache = steam().appAchievementProgressCache;
			// This call queues a request to Steam, so make it at most once a minute per game.
			if (Date.now() - (progressAsked.get(game.appid) ?? 0) > 60_000) {
				progressAsked.set(game.appid, Date.now());
				cache.GetAchievementProgress(game.appid);
			}
			const entry = cache.m_achievementProgress?.mapCache.get(game.appid);
			return entry?.total > 0 ? { unlocked: entry.unlocked ?? 0, total: entry.total } : null;
		}, null);
	},

	getDownloads() {
		return attempt(() => {
			const store = steam().downloadsStore;
			const downloads = new Map<number, Download>();
			// "0" is this computer; other entries belong to remote ones.
			for (const item of store.m_DownloadItems.get('0') ?? []) {
				const app = steam().appStore.GetAppOverviewByAppID(item.appid)?.local_per_client_data;
				const download = readDownload(item.appid, app, item, store.LocalDownloadOverview);
				if (download) downloads.set(item.appid, download);
			}
			return downloads;
		}, new Map<number, Download>());
	},
	isInstalled: (game) => attempt(() => isPlayable(steam().appStore.GetAppOverviewByAppID(game.appid)?.local_per_client_data), game.installed),
	showDownloads: () => openUrl('steam://open/downloads'),

	play(game) {
		const app = steam().appStore.GetAppOverviewByAppID(game.appid);
		openUrl(game.shortcut || steamProvider.isInstalled(game) ? `steam://rungameid/${app?.GetGameID?.() ?? game.appid}` : `steam://install/${game.appid}`);
	},
	details: (game) => openUrl(`steam://nav/games/details/${game.appid}`),
	trailersEnabled: trailerSetting.get,
};

