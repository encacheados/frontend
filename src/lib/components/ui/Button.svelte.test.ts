import { createRawSnippet } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Button from './Button.svelte';

const children = createRawSnippet(() => ({
	render: () => '<span>Guardar</span>'
}));

describe('Botón de Trace', () => {
	it('muestra su contenido y evita enviar formularios por defecto', async () => {
		const screen = await render(Button, { children });
		const button = screen.getByRole('button', { name: 'Guardar' });

		await expect.element(button).toBeVisible();
		await expect.element(button).toHaveAttribute('type', 'button');
	});

	it('ejecuta la acción al pulsarlo', async () => {
		const onclick = vi.fn();
		const screen = await render(Button, { children, onclick });

		await screen.getByRole('button', { name: 'Guardar' }).click();

		expect(onclick).toHaveBeenCalledOnce();
	});

	it.each([
		{ disabled: true, loading: false },
		{ disabled: false, loading: true }
	])('bloquea la acción con %o', async ({ disabled, loading }) => {
		const onclick = vi.fn();
		const screen = await render(Button, {
			children,
			onclick,
			disabled,
			loading
		});
		const button = screen.getByRole('button', { name: 'Guardar' });

		await expect.element(button).toBeDisabled();
		await expect.element(button).toHaveAttribute('aria-busy', String(loading));
		await button.click({ force: true });

		expect(onclick).not.toHaveBeenCalled();
	});
});
