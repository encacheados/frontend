import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Layout from './+layout.svelte';

const children = createRawSnippet(() => ({ render: () => '<p>Contenido</p>' }));

describe('+layout', () => {
	it('renders the page content and sets the document title', async () => {
		const screen = await render(Layout, { children, data: {}, params: {} });

		await expect.element(screen.getByText('Contenido')).toBeVisible();
		expect(document.title).toBe('Trace');
	});
});
