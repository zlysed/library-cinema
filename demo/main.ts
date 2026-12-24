import { CinemaButton } from '../frontend/button';
import type { Download, Game, Provider } from '../frontend/types';

const cdn = (id: number, file: string) => `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${id}/${file}`;
const names: [number, string][] = [
	[367520, 'Hollow Knight'], [1174180, 'Red Dead Redemption 2'], [620, 'Portal 2'], [400, 'Portal'], [105600, 'Terraria'], [413150, 'Stardew Valley'],
	[1145360, 'Hades'], [292030, 'The Witcher 3: Wild Hunt'], [1091500, 'Cyberpunk 2077'], [504230, 'Celeste'], [268910, 'Cuphead'], [550, 'Left 4 Dead 2'],
	[220, 'Half-Life 2'], [546560, 'Half-Life: Alyx'], [1245620, 'ELDEN RING'], [588650, 'Dead Cells'], [646570, 'Slay the Spire'], [753640, 'Outer Wilds'],
	[632470, 'Disco Elysium'], [264710, 'Subnautica'], [427520, 'Factorio'], [294100, 'RimWorld'], [391540, 'Undertale'], [250900, 'The Binding of Isaac: Rebirth'],
];
const now = Date.now() / 1000;
const games: Game[] = names.map(([appid, name], i) => ({
	appid, name, images: [cdn(appid, 'header.jpg')], installed: i % 3 !== 2, shortcut: false,
	minutes: i > 18 ? 0 : 2600 - i * 97, lastPlayed: i > 18 ? 0 : now - 86400 * (1 + i * i * 2.4),
}));
games.push({ appid: 1, name: 'Broken artwork', images: ['missing.jpg'], installed: true, shortcut: true, minutes: 5, lastPlayed: 0 });
const extra = Number(new URLSearchParams(location.search).get('extra') ?? 0);
for (let i = 0; i < extra; i++) games.push({ ...games[i % 24], appid: 1e7 + i, name: `Extra game ${i}`, minutes: 0, lastPlayed: 0, installed: false });

const trailers: Record<number, string> = {
	367520: 'https://video.akamai.steamstatic.com/store_trailers/367520/89922/b71b6a50e9aa2334fddca8fa2197cb26a3640832/1750517691/dash_h264.mpd',
	1174180: 'https://video.akamai.steamstatic.com/store_trailers/1174180/254564/0c67cc67d242324fc1ddda31dceb2a814e009c5b/1750634104/dash_h264.mpd',
};
// Click "Install" to watch a download run; Cyberpunk is paused, Half-Life 2 is queued.
const downloads = new Map<number, Download>([
	[1091500, { state: 'paused', percent: 39, bytesPerSecond: 0, secondsLeft: -1 }],
	[220, { state: 'queued', percent: 0, bytesPerSecond: 0, secondsLeft: -1 }],
]);
setInterval(() => {
	for (const [appid, d] of downloads) {
		if (d.state !== 'active') continue;
		d.percent += 4;
		d.secondsLeft = (100 - d.percent) * 9;
		if (d.percent < 100) continue;
		downloads.delete(appid);
		games.filter((g) => g.appid === appid).forEach((g) => (g.installed = true));
	}
}, 400);
let late = 0;
const log: string[] = ((window as any).demoLog = []);
const provider: Provider = {
	getLibrary: () => ({ all: [...games], favorites: games.slice(4, 8), collections: [{ id: 'uc-1', title: 'Sci-Fi', games: games.slice(8, 19) }] }),
	getHero: async (g) => ({ hero: cdn(g.appid, 'library_hero.jpg'), logos: [cdn(g.appid, 'logo.png')] }),
	getStoreInfo: async (g) => ({ description: "The banner shows the game you played last, with its artwork, logo and store description.", trailer: trailers[g.appid] }),
	// Portal 2 arrives late, like progress Steam still has to load. The Witcher 3 has none.
	getAchievements: (g) => {
		if (g.appid === 620 && Date.now() - (late ||= Date.now()) < 1200) return null;
		return { 367520: { unlocked: 27, total: 63 }, 1174180: { unlocked: 51, total: 51 }, 620: { unlocked: 50, total: 51 } }[g.appid] ?? null;
	},
	getDownloads: () => new Map(downloads),
	isInstalled: (g) => g.installed,
	showDownloads: () => log.push('downloads'),
	play: (g) => {
		log.push(`${g.installed ? 'play' : 'install'} ${g.appid}`);
		if (!g.installed) downloads.set(g.appid, { state: 'active', percent: 0, bytesPerSecond: 12_340_000, secondsLeft: 900 });
	},
	details: (g) => log.push(`details ${g.appid}`),
	trailersEnabled: () => true,
};
const cinema = new CinemaButton({ provider, beforeOpen: () => log.push('library'), inLibrary: () => (window as any).demoInLibrary !== false });
cinema.sync(document);
setInterval(() => cinema.sync(document), 1000);
