import assert from 'node:assert/strict';
import { test } from 'node:test';
import { downloadDetails, isPlayable, readDownload } from '../frontend/downloads.ts';

const overview = { update_appid: 7, paused: false, overall_percent_complete: 42.9, overall_estimated_time_remaining_sec: 290, update_network_bytes_per_second: 12_340_000 };

test('a running download uses the live overview', () => {
	const result = readDownload(7, { installed: true, display_status: 7, status_percentage: 50 }, { overall_percent_complete: 40 }, overview);
	assert.deepEqual(result, { state: 'active', percent: 42, bytesPerSecond: 12_340_000, secondsLeft: 290 });
});

test('the overview of another game is ignored', () => {
	const result = readDownload(8, { display_status: 7 }, { overall_percent_complete: 40 }, overview);
	assert.deepEqual(result, { state: 'active', percent: 40, bytesPerSecond: 0, secondsLeft: -1 });
});

test('paused, queued and failed downloads are recognised', () => {
	assert.equal(readDownload(1, { display_status: 22 }, { overall_percent_complete: 39 })?.state, 'paused');
	assert.equal(readDownload(1, { display_status: 18 })?.state, 'paused');
	assert.equal(readDownload(1, { display_status: 23, status_percentage: 36 })?.percent, 36);
	assert.equal(readDownload(1, { display_status: 38 })?.state, 'failed');
});

test('ready games, scheduled updates and unknown games show no download', () => {
	assert.equal(readDownload(1, { installed: true, display_status: 11 }), null);
	assert.equal(readDownload(1, { installed: true, display_status: 19, status_percentage: 0 }), null);
	assert.equal(readDownload(1), null);
});

test('a half downloaded game is not playable, although Steam calls it installed', () => {
	assert.equal(isPlayable({ installed: true, display_status: 22 }), false);
	assert.equal(isPlayable({ installed: true, display_status: 19 }), true);
	assert.equal(isPlayable({ installed: true, display_status: 11 }), true);
	assert.equal(isPlayable({ display_status: 9 }), false);
	assert.equal(isPlayable(undefined), false);
});

test('speed and remaining time are readable, unknown parts are left out', () => {
	const left = (time: string) => `${time} left`;
	const base = { state: 'active' as const, percent: 1 };
	assert.equal(downloadDetails({ ...base, bytesPerSecond: 12_340_000, secondsLeft: 290 }, 'en', left), '12.3 MB/s · 5 min left');
	assert.equal(downloadDetails({ ...base, bytesPerSecond: 0, secondsLeft: 7500 }, 'en', left), '2 h 5 min left');
	assert.equal(downloadDetails({ ...base, bytesPerSecond: 0, secondsLeft: -1 }, 'en', left), '');
	assert.equal(downloadDetails({ ...base, bytesPerSecond: 20_000, secondsLeft: -1 }, 'en', left), '');
});
