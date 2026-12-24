/**
 * Minimal muted player for Steam's DASH trailers: fixed-length segments, video track only.
 * Returns a function that stops playback and frees everything.
 */
export function playTrailer(video: HTMLVideoElement, manifestUrl: string, onPlaying: () => void): () => void {
	const win = video.ownerDocument.defaultView as (Window & typeof globalThis) | null;
	const abort = new AbortController();
	let objectUrl = '';
	let stopped = false;

	const load = async (url: string) => {
		const res = await fetch(url, { signal: abort.signal });
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		return res;
	};
	const event = (target: EventTarget, name: string) =>
		new Promise<void>((resolve, reject) => {
			target.addEventListener(name, () => resolve(), { once: true, signal: abort.signal });
			abort.signal.addEventListener('abort', () => reject(new Error('aborted')), { once: true });
		});

	const run = async () => {
		if (!win?.MediaSource) return;
		const xml = new DOMParser().parseFromString(await (await load(manifestUrl)).text(), 'text/xml');
		const reps = Array.from(xml.querySelectorAll('Representation[mimeType="video/mp4"]'));
		// Cards are small: the largest version up to 480p is plenty and saves bandwidth.
		const height = (r: Element) => Number(r.getAttribute('height'));
		const rep = reps.filter((r) => height(r) <= 480).sort((a, b) => height(b) - height(a))[0] ?? reps[reps.length - 1];
		const tpl = rep?.querySelector('SegmentTemplate') ?? rep?.parentElement?.querySelector('SegmentTemplate');
		if (!rep || !tpl) return;

		const mime = `video/mp4; codecs="${rep.getAttribute('codecs')}"`;
		if (!win.MediaSource.isTypeSupported(mime)) return;
		const segment = Number(tpl.getAttribute('duration')) / Number(tpl.getAttribute('timescale') || 1);
		const length = /PT(?:(\d+)H)?(?:(\d+)M)?(?:([\d.]+)S)?/.exec(xml.documentElement.getAttribute('mediaPresentationDuration') ?? '');
		const total = Number(length?.[1] ?? 0) * 3600 + Number(length?.[2] ?? 0) * 60 + Number(length?.[3] ?? 0);
		const first = Number(tpl.getAttribute('startNumber') || 1);
		const resolve = (name: string, n = 0) =>
			new URL(
				(tpl.getAttribute(name) ?? '')
					.replace('$RepresentationID$', rep.getAttribute('id') ?? '')
					.replace(/\$Number%0(\d+)d\$/, (_, width) => String(n).padStart(Number(width), '0'))
					.replace('$Number$', String(n)),
				manifestUrl,
			).href;

		const source = new win.MediaSource();
		objectUrl = win.URL.createObjectURL(source);
		const opened = event(source, 'sourceopen');
		video.src = objectUrl;
		await opened;
		const buffer = source.addSourceBuffer(mime);
		const append = async (url: string) => {
			const data = await (await load(url)).arrayBuffer();
			if (stopped) return;
			const done = event(buffer, 'updateend');
			buffer.appendBuffer(data);
			await done;
		};

		await append(resolve('initialization'));
		video.muted = true;
		video.addEventListener('playing', onPlaying, { once: true, signal: abort.signal });
		const count = Math.ceil(total / segment);
		for (let i = 0; i < count && !stopped; i++) {
			await append(resolve('media', first + i));
			if (i === 0) video.play().catch(() => {});
			// Stay at most ~9 seconds ahead of playback.
			while (!stopped && (i + 1) * segment - video.currentTime > 9) await event(video, 'timeupdate');
		}
		if (!stopped && source.readyState === 'open') source.endOfStream();
	};

	run().catch((error) => {
		if (!stopped) console.warn('[Library Cinema] trailer failed', error);
	});

	return () => {
		stopped = true;
		abort.abort();
		video.pause();
		video.removeAttribute('src');
		video.load();
		if (objectUrl) win?.URL.revokeObjectURL(objectUrl);
	};
}
