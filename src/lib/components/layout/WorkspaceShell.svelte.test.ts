import { createRawSnippet } from 'svelte';
import '../../../app.css';
import HouseIcon from '@lucide/svelte/icons/house';
import BookOpenIcon from '@lucide/svelte/icons/book-open';
import { describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import WorkspaceShell from './WorkspaceShell.svelte';
import type { NavigationItem } from './navigation.ts';

vi.mock('$app/state', () => ({
	page: {
		url: new URL('http://localhost/workspaces/workspace-demo')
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
		href: 'workspaces/workspace-demo',
		icon: HouseIcon
	},
	{
		id: 'courses',
		label: 'Cursos',
		icon: BookOpenIcon
	}
];

describe('Shared workspace layout', () => {
	it('renders the workspace name and page content', async () => {
		await page.viewport(1280, 800);

		const screen = await render(WorkspaceShell, {
			items,
			workspaceName: 'Workspace de prueba',
			children
		});

		await expect.element(screen.getByText('Workspace de prueba')).toBeVisible();
		await expect.element(screen.getByText('Contenido del área')).toBeVisible();
	});

	it('marks the current link and disables unavailable navigation items', async () => {
		await page.viewport(1280, 800);

		const screen = await render(WorkspaceShell, {
			items,
			workspaceName: 'Workspace de prueba',
			children
		});

		const home = screen.getByRole('link', { name: 'Inicio' });

		await expect.element(home).toHaveAttribute('href', '/workspaces/workspace-demo');
		await expect.element(home).toHaveAttribute('aria-current', 'page');

		await expect
			.element(screen.getByRole('button', { name: 'Cursos (próximamente)' }))
			.toBeDisabled();
	});

	it('opens the mobile panel and closes it with the keyboard', async () => {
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

		// Focus the dialog and wait for the link tooltip to close before sending Escape.
		const dialog = page.getByRole('dialog');
		dialog.element().focus();
		await expect.element(dialog).toHaveFocus();
		await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
		await userEvent.keyboard('{Escape}');

		await expect
			.poll(() => {
				const panel = document.querySelector('[role="dialog"][data-mobile="true"]');

				return panel === null || panel.getAttribute('data-state') === 'closed';
			})
			.toBe(true);
	});

	it('closes the mobile panel when a navigation link is selected', async () => {
		await page.viewport(390, 844);
		const screen = await render(WorkspaceShell, {
			items,
			workspaceName: 'Workspace de prueba',
			children
		});
		await screen.getByRole('button', { name: 'Toggle Sidebar' }).click();
		const home = page.getByRole('link', { name: 'Inicio' });
		await expect.element(home).toBeVisible();
		home.element().setAttribute('href', '#workspace-navigation-test');
		await home.click();
		await expect
			.poll(() => {
				const panel = document.querySelector('[role="dialog"][data-mobile="true"]');
				return panel === null || panel.getAttribute('data-state') === 'closed';
			})
			.toBe(true);
	});

	it('collapses and expands desktop navigation', async () => {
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
