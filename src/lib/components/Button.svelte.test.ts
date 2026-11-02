import { createRawSnippet } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Button from './Button.svelte';

const children = createRawSnippet(() => ({ render: () => '<span>Guardar</span>' }));

describe('Button', () => {
	it('renders its content', async () => {
		const screen = await render(Button, { children });

		await expect.element(screen.getByRole('button', { name: 'Guardar' })).toBeVisible();
	});

	it('calls onclick when clicked', async () => {
		const onclick = vi.fn();
		const screen = await render(Button, { children, onclick });

		await screen.getByRole('button', { name: 'Guardar' }).click();

		expect(onclick).toHaveBeenCalledOnce();
	});

	it('defaults to type="button"', async () => {
		const screen = await render(Button, { children });

		await expect.element(screen.getByRole('button')).toHaveAttribute('type', 'button');
	});

	it('does not call onclick when disabled', async () => {
		const onclick = vi.fn();
		const screen = await render(Button, { children, onclick, disabled: true });

		await screen.getByRole('button').click({ force: true });

		expect(onclick).not.toHaveBeenCalled();
	});
});
