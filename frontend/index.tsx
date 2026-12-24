import { definePlugin, ToggleField } from 'millennium';
import { useState } from 'react';
import { CinemaButton } from './button';
import { t } from './i18n';
import { logoSvg } from './logo';
import { showLibrary, steamProvider, trailerSetting } from './steam';

const mainWindow = () => (window as any).SteamUIStore?.WindowStore?.MainWindowInstance;

const Settings = () => {
	const [trailers, setTrailers] = useState(trailerSetting.get());
	return (
		<ToggleField
			label={t.trailers}
			description={t.trailersHint}
			checked={trailers}
			onChange={(on: boolean) => {
				trailerSetting.set(on);
				setTrailers(on);
			}}
		/>
	);
};

export default definePlugin(() => {
	const cinema = new CinemaButton({
		provider: steamProvider,
		beforeOpen: showLibrary,
		inLibrary: () => {
			const path: string | undefined = mainWindow()?.LocationPathName;
			return !path || path.startsWith('/library');
		},
	});
	const timer = setInterval(() => {
		try {
			const doc: Document | undefined = mainWindow()?.BrowserWindow?.document;
			if (doc?.body) cinema.sync(doc);
		} catch (error) {
			console.error('[Library Cinema]', error);
		}
	}, 1000);

	return {
		title: 'Library Cinema',
		icon: <div style={{ width: 20, height: 20 }} dangerouslySetInnerHTML={{ __html: logoSvg('lc-logo-settings') }} />,
		content: <Settings />,
		onDismount() {
			clearInterval(timer);
			cinema.destroy();
		},
	};
});
