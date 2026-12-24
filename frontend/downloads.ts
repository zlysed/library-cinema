import type { Download } from './types';

/** Steam's display status codes that matter here. */
const ACTIVE = [3, 5, 6, 7]; // installing, validating, updating, downloading
const PAUSED = [18, 22]; // update paused, download paused
const QUEUED = 23; // a scheduled update (19) is left out: the game stays playable
const FAILED = [38, 39]; // download failed, update failed
/** Steam already calls these "installed", although the first download has not finished. */
const INCOMPLETE = [7, 22, 23, 24, 25, 38];

interface AppStatus {
	installed?: boolean;
	display_status?: number;
	status_percentage?: number;
}
interface Overview {
	update_appid: number;
	paused: boolean;
	overall_percent_complete: number;
	overall_estimated_time_remaining_sec: number;
	update_network_bytes_per_second: number;
}

export const isPlayable = (app?: AppStatus) => !!app?.installed && !INCOMPLETE.includes(app.display_status ?? 0);

export function readDownload(appid: number, app?: AppStatus, item?: { overall_percent_complete?: number }, overview?: Overview): Download | null {
	const status = app?.display_status ?? 0;
	const state = ACTIVE.includes(status) ? 'active' : PAUSED.includes(status) ? 'paused' : status === QUEUED ? 'queued' : FAILED.includes(status) ? 'failed' : null;
	if (!state) return null;
	const live = state === 'active' && overview?.update_appid === appid && !overview.paused ? overview : undefined;
	const percent = live?.overall_percent_complete ?? item?.overall_percent_complete ?? app?.status_percentage ?? 0;
	return {
		state,
		percent: Math.max(0, Math.min(100, Math.floor(percent))),
		bytesPerSecond: live?.update_network_bytes_per_second ?? 0,
		secondsLeft: live?.overall_estimated_time_remaining_sec ?? -1,
	};
}

/** Speed and remaining time, for example "12.3 MB/s · 5 min left". Unknown parts are left out. */
export function downloadDetails(download: Download, locale: string, left: (time: string) => string): string {
	const parts: string[] = [];
	// Anything slower would read "0.0 MB/s".
	if (download.bytesPerSecond >= 50_000) {
		parts.push(`${(download.bytesPerSecond / 1e6).toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MB/s`);
	}
	if (download.secondsLeft > 0) {
		const minutes = Math.ceil(download.secondsLeft / 60);
		parts.push(left(minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`));
	}
	return parts.join(' · ');
}
