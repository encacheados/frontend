import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';
import { enhancedImages } from '@sveltejs/enhanced-img';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
	plugins: [
		tailwindcss(),
		enhancedImages(),
		sveltekit({
			inlineStyleThreshold: 100_000,
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
			// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
			// See https://svelte.dev/docs/kit/adapters for more information about adapters.
			adapter: adapter()
		})
	],
	test: {
		coverage: {
			provider: 'v8',
			include: ['src/**/*.{ts,svelte}'],
			exclude: ['src/**/*.test.ts', 'src/**/(stories|mocks)', 'src/**/*.d.ts'],
			reporter: ['text', 'html', 'json-summary', 'lcov']
		},
		projects: [
			{
				extends: true,
				test: {
					name: 'unit',
					environment: 'node',
					include: ['src/**/*.test.ts'],
					exclude: ['src/**/*.svelte.test.ts']
				}
			},
			{
				extends: true,
				// Preoptimize dependencies before launching Chromium to avoid mid-test reloads.
				optimizeDeps: {
					include: [
						'@lucide/svelte',
						'@internationalized/date',
						'bits-ui',
						'cn',
						'layerchart',
						'tailwind-variants',
						'@lucide/svelte/icons/house',
						'@lucide/svelte/icons/arrow-left',
						'@lucide/svelte/icons/book-open',
						'@lucide/svelte/icons/panel-left',
						'@lucide/svelte/icons/ellipsis',
						'@lucide/svelte/icons/x',
						'@lucide/svelte/icons/chevron-down',
						'@lucide/svelte/icons/chevron-left',
						'@lucide/svelte/icons/chevron-right',
						'@lucide/svelte/icons/circle-check',
						'@lucide/svelte/icons/file-pen-line',
						'@lucide/svelte/icons/users'
					]
				},
				test: {
					name: 'component',
					include: ['src/**/*.svelte.test.ts'],
					browser: {
						enabled: true,
						headless: true,
						provider: playwright(),
						instances: [{ browser: 'chromium' }]
					}
				}
			}
		]
	}
});
