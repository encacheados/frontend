/// <reference types="vite/client" />
import type { Preview } from '@storybook/sveltekit';
import '../src/app.css';
import './preview.css';
const preview: Preview = {
	globalTypes: {
		traceTheme: {
			description: 'Tema visual de Trace',
			toolbar: {
				title: 'Tema de Trace',
				icon: 'circlehollow',
				dynamicTitle: true,
				items: [
					{ value: 'light', title: 'Claro' },
					{ value: 'dark', title: 'Oscuro' },
					{ value: 'system', title: 'Sistema' }
				]
			}
		}
	},
	initialGlobals: {
		traceTheme: 'system'
	},
	decorators: [
		(story, context) => {
			if (typeof document !== 'undefined') {
				document.documentElement.dataset.traceTheme = context.globals.traceTheme ?? 'system';
			}
			return story();
		}
	],
	parameters: {
		// The Trace theme controls the background together with component colors.
		backgrounds: { disable: true },
		controls: {
			matchers: {
				color: /(background|color)$/i,
				date: /Date$/i
			}
		}
	}
};

export default preview;
