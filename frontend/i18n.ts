const en = {
	open: 'Open Library Cinema', close: 'Back to the normal library', continue: 'Continue playing', favorites: 'Favorites',
	installed: 'Ready to play', rediscover: 'Rediscover', unplayed: 'Never played', all: 'All games', search: 'Search your games',
	results: 'Results', none: 'No games found', play: 'Play', install: 'Install', details: 'Details', lastPlayed: 'Last played',
	hours: 'h played', never: 'Not played yet', achievements: 'Achievements', trailers: 'Play trailers on hover',
	trailersHint: 'Muted trailers are streamed from the Steam store.', left: 'Scroll left', right: 'Scroll right',
	active: 'Loading', paused: 'Paused', queued: 'Queued', failed: 'Failed', showDownloads: 'Show downloads', timeLeft: (time: string) => `${time} left`,
};
const de: typeof en = {
	open: 'Library Cinema öffnen', close: 'Zur normalen Bibliothek', continue: 'Weiterspielen', favorites: 'Favoriten',
	installed: 'Sofort spielbar', rediscover: 'Wiederentdecken', unplayed: 'Noch nie gespielt', all: 'Alle Spiele', search: 'Spiele suchen',
	results: 'Ergebnisse', none: 'Keine Spiele gefunden', play: 'Spielen', install: 'Installieren', details: 'Details', lastPlayed: 'Zuletzt gespielt',
	hours: 'Std. gespielt', never: 'Noch nicht gespielt', achievements: 'Errungenschaften', trailers: 'Trailer beim Hovern abspielen',
	trailersHint: 'Trailer werden ohne Ton aus dem Steam-Shop gestreamt.', left: 'Nach links', right: 'Nach rechts',
	active: 'Lädt', paused: 'Pausiert', queued: 'Wartet', failed: 'Fehler', showDownloads: 'Downloads anzeigen', timeLeft: (time: string) => `noch ${time}`,
};
export const isGerman = navigator.language.toLowerCase().startsWith('de');
export const t = isGerman ? de : en;
export const storeLanguage = isGerman ? 'german' : 'english';
