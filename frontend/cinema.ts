import { isGerman, t } from './i18n';
import { logoSvg } from './logo';
import { buildRows, searchGames } from './rows';
import { css } from './styles';
import { playTrailer } from './trailer';
import type { Game, Provider, Row } from './types';

const HOVER_DELAY = 750;
const ACHIEVEMENT_POLL = 500;
const ACHIEVEMENT_TRIES = 12;
const GRID_CHUNK = 60;

export function ensureStyles(doc: Document) {
	if (doc.getElementById('lc-styles')) return;
	const style = doc.createElement('style');
	style.id = 'lc-styles';
	style.textContent = css;
	doc.head.append(style);
}

/** Builds the cinema view over the area below `top` pixels. Returns a function that removes it. */
export function openCinema(doc: Document, provider: Provider, top: number, onClose: () => void): () => void {
	const win = doc.defaultView!;
	const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') => {
		const node = doc.createElement(tag);
		if (className) node.className = className;
		if (text) node.textContent = text;
		return node;
	};
	const button = (className: string, label: string, action: () => void) => {
		const node = el('button', className, label);
		node.type = 'button';
		node.addEventListener('click', (event) => {
			event.stopPropagation();
			action();
		});
		return node;
	};

	ensureStyles(doc);
	const life = new AbortController();
	const library = provider.getLibrary();
	const all = library.all.sort((a, b) => a.name.localeCompare(b.name));
	const root = el('div', 'lc-root');
	root.style.setProperty('--lc-top', `${top}px`);
	root.setAttribute('role', 'region');
	root.setAttribute('aria-label', 'Library Cinema');

	let hoverTimer = 0;
	let achievementTimer = 0;
	let hovered: HTMLElement | null = null;
	let stopTrailer: (() => void) | null = null;

	const leave = () => {
		win.clearTimeout(hoverTimer);
		win.clearTimeout(achievementTimer);
		stopTrailer?.();
		stopTrailer = null;
		hovered = null;
		root.classList.remove('lc-hot');
	};
	const showDetails = (game: Game) => {
		onClose();
		provider.details(game);
	};
	const actions = (game: Game) => {
		const box = el('div', 'lc-actions');
		box.append(
			button('lc-primary', game.installed || game.shortcut ? `▶ ${t.play}` : t.install, () => provider.play(game)),
			button('lc-secondary', t.details, () => showDetails(game)),
		);
		return box;
	};
	const playtime = (game: Game) =>
		game.minutes ? `${(game.minutes / 60).toLocaleString(isGerman ? 'de' : 'en', { maximumFractionDigits: 1 })} ${t.hours}` : t.never;

	/** Steam loads missing progress in the background, so look again a few times while hovering. */
	const showAchievements = (box: HTMLElement, game: Game, tries = ACHIEVEMENT_TRIES) => {
		const progress = provider.getAchievements(game);
		if (progress) {
			// Rounded down, so 100 % really means everything is unlocked.
			const percent = Math.floor((progress.unlocked / progress.total) * 100);
			const track = el('i');
			const fill = el('b');
			fill.style.width = `${percent}%`;
			track.append(fill);
			box.classList.toggle('lc-complete', percent === 100);
			box.replaceChildren(el('span', '', `🏆 ${t.achievements}: ${percent} % (${progress.unlocked}/${progress.total})`), track);
		}
		if (tries > 1) achievementTimer = win.setTimeout(() => showAchievements(box, game, tries - 1), ACHIEVEMENT_POLL);
	};

	const enter = (card: HTMLElement, art: HTMLElement, achievements: HTMLElement, game: Game) => {
		leave();
		hovered = card;
		const box = card.getBoundingClientRect();
		root.style.setProperty('--lc-x', `${box.left + box.width / 2}px`);
		root.style.setProperty('--lc-y', `${box.top + box.height / 2 - top}px`);
		root.classList.add('lc-hot');
		// Enlarged cards at the window edge grow inwards instead of being cut off.
		card.classList.toggle('lc-first', box.left < 70);
		card.classList.toggle('lc-last', box.right > win.innerWidth - 70);
		showAchievements(achievements, game);
		if (!provider.trailersEnabled()) return;
		hoverTimer = win.setTimeout(async () => {
			const info = await provider.getStoreInfo(game);
			if (hovered !== card || !info?.trailer) return;
			const video = el('video');
			video.muted = true;
			video.playsInline = true;
			art.append(video);
			const stop = playTrailer(video, info.trailer, () => video.classList.add('lc-live'));
			stopTrailer = () => {
				stop();
				video.remove();
			};
		}, HOVER_DELAY);
	};

	const createCard = (game: Game) => {
		const card = el('div', 'lc-card');
		const art = button('lc-art', '', () => showDetails(game));
		art.setAttribute('aria-label', game.name);
		const sources = [...game.images];
		const image = el('img');
		image.alt = '';
		image.loading = 'lazy';
		image.draggable = false;
		const next = () => {
			const source = sources.shift();
			if (source) image.src = source;
			else image.replaceWith(el('span', '', game.name));
		};
		image.addEventListener('error', next);
		art.append(image);
		next();

		const panel = el('div', 'lc-panel');
		const achievements = el('div', 'lc-achievements');
		panel.append(el('strong', '', game.name), el('small', '', playtime(game)), achievements, actions(game));
		card.append(art, panel);
		card.addEventListener('mouseenter', () => enter(card, art, achievements, game));
		card.addEventListener('mouseleave', leave);
		return card;
	};

	const createRow = (row: Row, index: number) => {
		const section = el('section', 'lc-row');
		section.style.setProperty('--i', String(Math.min(index, 6)));
		const track = el('div', 'lc-track');
		track.append(...row.games.map(createCard));
		const page = (direction: number) => track.scrollBy({ left: direction * track.clientWidth * 0.85, behavior: 'smooth' });
		const prev = button('lc-arrow lc-prev', '‹', () => page(-1));
		const forward = button('lc-arrow lc-next', '›', () => page(1));
		prev.setAttribute('aria-label', t.left);
		forward.setAttribute('aria-label', t.right);
		const update = () => {
			prev.hidden = track.scrollLeft < 5;
			forward.hidden = track.scrollLeft + track.clientWidth > track.scrollWidth - 5;
		};
		track.addEventListener('scroll', update);
		win.addEventListener('resize', update, { signal: life.signal });
		win.setTimeout(update, 0);
		section.append(el('h2', '', row.title), track, prev, forward);
		return section;
	};

	const createHero = (game: Game) => {
		const hero = el('header', 'lc-hero');
		const art = el('div', 'lc-hero-art');
		const text = el('div', 'lc-hero-text');
		const title = el('h1', '', game.name);
		const played = game.lastPlayed
			? `${t.lastPlayed}: ${new Date(game.lastPlayed * 1000).toLocaleDateString(isGerman ? 'de' : 'en')} · ${playtime(game)}`
			: playtime(game);
		const description = el('p');
		text.append(title, el('p', 'lc-meta', played), description, actions(game));
		hero.append(art);
		const wrap = el('div', 'lc-top');
		wrap.append(hero, text);

		const setArt = (url: string) => (art.style.backgroundImage = `url("${url.replace(/["\\\n]/g, encodeURIComponent)}")`);
		provider
			.getHero(game)
			.then(({ hero: url, logos }) => {
				const image = url ?? game.images[0];
				if (image) setArt(image);
				const logo = el('img');
				logo.alt = game.name;
				logo.addEventListener('load', () => title.replaceWith(logo), { once: true });
				logo.addEventListener('error', () => {
					const following = logos.shift();
					if (following) logo.src = following;
				});
				const first = logos.shift();
				if (first) logo.src = first;
			})
			.catch((error) => console.warn('[Library Cinema] hero artwork failed', error));
		provider.getStoreInfo(game).then((info) => (description.textContent = info?.description ?? ''));
		return wrap;
	};

	const scroll = el('div', 'lc-scroll');
	const rows = buildRows(library, t);
	const featured = rows[0]?.games[0] ?? all[0];
	if (featured) scroll.append(createHero(featured));
	const rowBox = el('div', 'lc-rows');
	rowBox.append(...rows.map(createRow));

	// The full list grows while scrolling, so large libraries still open instantly.
	const grid = el('section', 'lc-grid');
	const heading = el('h2');
	const cells = el('div', 'lc-cells');
	grid.append(heading, cells);
	let list: Game[] = [];
	let shown = 0;
	const fill = () => {
		if (shown >= list.length || scroll.scrollTop + scroll.clientHeight < scroll.scrollHeight - 900) return;
		cells.append(...list.slice(shown, shown + GRID_CHUNK).map(createCard));
		shown += GRID_CHUNK;
	};
	const setList = (title: string, games: Game[]) => {
		leave();
		heading.textContent = games.length ? `${title} (${games.length})` : t.none;
		cells.replaceChildren();
		list = games;
		shown = 0;
		fill();
	};
	scroll.append(rowBox, grid);
	scroll.addEventListener('scroll', fill);

	const bar = el('div', 'lc-bar');
	const search = el('input');
	search.type = 'search';
	search.placeholder = t.search;
	search.setAttribute('aria-label', t.search);
	search.addEventListener('input', () => {
		const query = search.value.trim();
		root.classList.toggle('lc-searching', !!query);
		scroll.scrollTop = 0;
		setList(query ? t.results : t.all, query ? searchGames(all, query) : all);
	});
	const close = button('lc-close', '✕', onClose);
	close.title = t.close;
	close.setAttribute('aria-label', t.close);
	bar.append(search, close);

	const intro = el('div', 'lc-intro');
	intro.innerHTML = logoSvg('lc-logo-intro');
	root.append(el('div', 'lc-glow'), scroll, bar, intro);
	doc.body.append(root);
	setList(t.all, all);
	win.setTimeout(() => intro.remove(), 1300);
	void root.offsetWidth;
	root.classList.add('lc-show');

	doc.addEventListener(
		'keydown',
		(event) => {
			if (event.key !== 'Escape') return;
			event.stopPropagation();
			if (!search.value) return onClose();
			search.value = '';
			search.dispatchEvent(new win.Event('input'));
		},
		{ capture: true, signal: life.signal },
	);
	win.addEventListener('blur', leave, { signal: life.signal });

	return () => {
		life.abort();
		leave();
		root.classList.remove('lc-show');
		win.setTimeout(() => root.remove(), 350);
	};
}
