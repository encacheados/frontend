import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// Storybook renders components without running SvelteKit's application server.
export default defineConfig({
	plugins: [tailwindcss(), svelte({ configFile: false })]
});
