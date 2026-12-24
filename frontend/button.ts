import { ensureStyles, openCinema } from './cinema';
import { t } from './i18n';
import { logoSvg } from './logo';
import type { Provider } from './types';

/**
 * Finds the row with the back/forward arrows and the Store, Library, Community and name tabs.
 * Steam's class names change with every update, so this relies on the row's structure instead.
 */
export function findNavRow(doc: Document): HTMLElement | null {
	for (const arrow of doc.querySelectorAll('div > svg[viewBox="0 0 16 16"]:first-child')) {
		const row = arrow.parentElement!;
		const tabs = [...row.children].filter((c) => c.tagName === 'DIV' && c.textContent?.trim());
		if (row.children[1]?.tagName.toLowerCase() === 'svg' && tabs.length >= 3) return row;
	}
	return null;
}

export interface Host {
	provider: Provider;
	/** Called before opening, to leave web pages that Steam draws above everything else. */
	beforeOpen(): void;
	/** False once the user has moved on to another part of Steam. */
	inLibrary(): boolean;
}

export class CinemaButton {
	private controls?: HTMLElement;
	private toggle?: HTMLButtonElement;
	private closeCinema?: () => void;
	private openedAt = 0;

	constructor(private host: Host) {}

	/** Safe to call repeatedly: Steam rebuilds its window from time to time. */
	sync(doc: Document) {
		if (this.closeCinema && Date.now() - this.openedAt > 2500 && !this.host.inLibrary()) this.close();
		if (this.controls?.isConnected && this.controls.ownerDocument === doc) return;
		const row = findNavRow(doc);
		if (!row) return;
		this.close();
		ensureStyles(doc);
		const button = doc.createElement('button');
		button.type = 'button';
		button.className = 'lc-button';
		button.title = t.open;
		button.setAttribute('aria-label', t.open);
		button.innerHTML = logoSvg('lc-logo-button');
		const toggle = doc.createElement('button');
		toggle.type = 'button';
		toggle.className = 'lc-switch';
		toggle.setAttribute('role', 'switch');
		toggle.setAttribute('aria-label', 'Library Cinema');
		const controls = doc.createElement('div');
		controls.className = 'lc-controls';
		controls.append(button, toggle);
		controls.addEventListener('click', (event) => {
			event.stopPropagation();
			if (event.target === controls) return;
			if (this.closeCinema) this.close();
			else this.open(row);
		});
		row.append(controls);
		// Any other tab in the row leaves the cinema.
		row.addEventListener('click', (event) => !controls.contains(event.target as Node) && this.close(), true);
		this.controls = controls;
		this.toggle = toggle;
		this.show(false);
	}

	private show(on: boolean) {
		this.controls?.classList.toggle('lc-on', on);
		this.toggle?.setAttribute('aria-checked', String(on));
		if (this.toggle) this.toggle.title = on ? t.close : t.open;
	}

	private open(row: HTMLElement) {
		this.host.beforeOpen();
		this.openedAt = Date.now();
		const top = Math.ceil(row.getBoundingClientRect().bottom);
		this.closeCinema = openCinema(row.ownerDocument, this.host.provider, top, () => this.close());
		this.show(true);
	}

	close() {
		this.closeCinema?.();
		this.closeCinema = undefined;
		this.show(false);
	}

	destroy() {
		this.close();
		this.controls?.remove();
	}
}
