export interface Game {
	appid: number;
	name: string;
	images: string[];
	installed: boolean;
	minutes: number;
	lastPlayed: number;
	/** Shortcuts to non-Steam programs have no store page. */
	shortcut: boolean;
}

export interface Row {
	id: string;
	title: string;
	games: Game[];
}

export interface Achievements {
	unlocked: number;
	total: number;
}

export interface Download {
	state: 'active' | 'paused' | 'queued' | 'failed';
	percent: number;
	/** 0 while unknown. */
	bytesPerSecond: number;
	/** -1 while unknown. */
	secondsLeft: number;
}

export interface StoreInfo {
	description: string;
	trailer?: string;
}

/** Everything the UI needs from its host: Steam itself, or the browser demo. */
export interface Provider {
	getLibrary(): { all: Game[]; favorites: Game[]; collections: Row[] };
	getHero(game: Game): Promise<{ hero?: string; logos: string[] }>;
	getStoreInfo(game: Game): Promise<StoreInfo | null>;
	/** Known progress right now, or null. Asking also makes Steam refresh missing or outdated values. */
	getAchievements(game: Game): Achievements | null;
	/** Unfinished downloads and updates by app id, read once a second while the cinema is open. */
	getDownloads(): Map<number, Download>;
	/** Whether the game can be started right now. */
	isInstalled(game: Game): boolean;
	showDownloads(): void;
	play(game: Game): void;
	details(game: Game): void;
	trailersEnabled(): boolean;
}
