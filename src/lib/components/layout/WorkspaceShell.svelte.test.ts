import { createRawSnippet } from 'svelte';
import '../../../app.css';
import HouseIcon from '@lucide/svelte/icons/house';
import BookOpenIcon from '@lucide/svelte/icons/book-open';
import { describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import WorkspaceShell from './WorkspaceShell.svelte';
import type { NavigationItem } from './navigation.js';

vi.mock('$app/state', () => ({
	page: {
		url: new URL('http://localhost/admin')
	}
}));

vi.mock('$app/paths', () => ({
	resolve: (path: string) => `/${path}`
}));

const children = createRawSnippet(() => ({
	render: () => '<p>Contenido del área</p>'
}));

const items: NavigationItem[] = [
	{
		id: 'home',
		label: 'Inicio',
		href: 'admin',
		icon: HouseIcon
	},
	{
		id: 'courses',
		label: 'Cursos',
		icon: BookOpenIcon
	}
];

describe('Layout compartido', () => {
	it('muestra el workspace y el contenido de la página', async () => {
		await page.viewport(1280, 800);

		const screen = await render(WorkspaceShell, {
			items,
			workspaceName: 'Workspace de prueba',
			children
		});

		await expect.element(screen.getByText('Workspace de prueba')).toBeVisible();
		await expect.element(screen.getByText('Contenido del área')).toBeVisible();
	});

	it('identifica el acceso actual y deshabilita los pendientes', async () => {
		await page.viewport(1280, 800);

		const screen = await render(WorkspaceShell, {
			items,
			workspaceName: 'Workspace de prueba',
			children
		});

		const home = screen.getByRole('link', { name: 'Inicio' });

		await expect.element(home).toHaveAttribute('href', '/admin');
		await expect.element(home).toHaveAttribute('aria-current', 'page');

		await expect
			.element(screen.getByRole('button', { name: 'Cursos (próximamente)' }))
			.toBeDisabled();
	});

	it('permite abrir el panel móvil y cerrarlo con teclado', async () => {
		await page.viewport(390, 844);

		const screen = await render(WorkspaceShell, {
			items,
			workspaceName: 'Workspace de prueba',
			children
		});

		await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();

		await screen.getByRole('button', { name: 'Toggle Sidebar' }).click();

		await expect.element(page.getByRole('dialog')).toBeVisible();
		await expect.element(page.getByRole('link', { name: 'Inicio' })).toBeVisible();

		// Salir del enlace también cierra su tooltip de foco antes de probar el panel.
		await userEvent.tab();
		await userEvent.keyboard('{Escape}');

		await expect
			.poll(() => {
				const panel = document.querySelector('[role="dialog"][data-mobile="true"]');

				return panel === null || panel.getAttribute('data-state') === 'closed';
			})
			.toBe(true);
	});

	it('cierra el panel móvil al seleccionar un acceso', async () => {
		await page.viewport(390, 844);
		const screen = await render(WorkspaceShell, {
			items,
			workspaceName: 'Workspace de prueba',
			children
		});
		await screen.getByRole('button', { name: 'Toggle Sidebar' }).click();
		const home = page.getByRole('link', { name: 'Inicio' });
		await expect.element(home).toBeVisible();
		// Conservamos el clic real, pero sustituimos el destino por un fragmento
		// para no abandonar la página de Vitest. No cancelamos el evento: Bits UI
		// omite los handlers combinados cuando defaultPrevented ya es true.
		home.element().setAttribute('href', '#workspace-navigation-test');
		await home.click();
		await expect
			.poll(() => {
				const panel = document.querySelector('[role="dialog"][data-mobile="true"]');
				return panel === null || panel.getAttribute('data-state') === 'closed';
			})
			.toBe(true);
	});

	it('permite contraer y expandir la navegación de escritorio', async () => {
		await page.viewport(1280, 800);
		const screen = await render(WorkspaceShell, {
			items,
			workspaceName: 'Workspace de prueba',
			children
		});
		const trigger = screen.getByRole('button', { name: 'Toggle Sidebar' });
		await trigger.click();
		await expect
			.poll(() => document.querySelector('[data-collapsible]')?.getAttribute('data-state'))
			.toBe('collapsed');
		await expect.element(screen.getByRole('link', { name: 'Inicio' })).toBeVisible();
		await trigger.click();
		await expect
			.poll(() => document.querySelector('[data-collapsible]')?.getAttribute('data-state'))
			.toBe('expanded');
	});
});
