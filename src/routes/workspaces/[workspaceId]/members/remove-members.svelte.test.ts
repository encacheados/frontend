import '../../../../app.css';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import MembersPage from './+page.svelte';
import { workspaceContextMock } from '#lib/mocks/workspace-context.ts';
import { workspaceMembersMock } from '#lib/mocks/workspace-members.ts';
import type { WorkspaceMember } from '#lib/types/workspace-members.ts';

const teamId = '55555555-5555-4555-8555-555555555555';
const first = workspaceMembersMock[0];
const second: WorkspaceMember = {
	id: '33333333-3333-4333-8333-333333333333',
	name: 'Valentina Rojas',
	rut: '22222222-2',
	role: 'collaborator',
	active: true
};

afterEach(() => vi.restoreAllMocks());

async function renderPage() {
	await page.viewport(1280, 900);
	await render(MembersPage, {
		form: null,
		data: {
			teamList: {
				teams: [
					{
						id: teamId,
						name: 'Cuadrilla Norte',
						members: [first, second].map(({ id, name }) => ({
							id,
							name,
							status: 'active' as const
						}))
					}
				]
			},
			workspaceContext: { ...structuredClone(workspaceContextMock), role: 'admin' },
			members: [...structuredClone(workspaceMembersMock), second]
		},
		params: { workspaceId: 'workspace-demo' }
	});
}

describe('Workspace membership changes', () => {
	it('asks for confirmation before removing selected people from a team', async () => {
		const requests: unknown[] = [];
		vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
			expect(String(input)).toContain('/members/teams/remove-members');
			requests.push(JSON.parse(String(init?.body)));
			return Response.json({ success: true });
		});
		await renderPage();
		await page.getByRole('tab', { name: 'Equipos', exact: true }).click();
		await page.getByRole('button', { name: 'Acciones para Cuadrilla Norte' }).click();
		await page.getByRole('menuitem', { name: 'Quitar integrantes' }).click();
		const dialog = page.getByRole('dialog');
		await dialog.getByRole('checkbox', { name: first.name }).click();
		await dialog.getByRole('button', { name: 'Continuar' }).click();
		await expect.element(dialog.getByText('Confirma el retiro')).toBeVisible();
		expect(requests).toHaveLength(0);
		await dialog.getByRole('button', { name: 'Confirmar retiro' }).click();
		expect(requests).toEqual([{ teamId, membersIds: [first.id] }]);
		await expect.element(dialog).not.toBeInTheDocument();
		const teamRow = page.getByRole('row', { name: /Cuadrilla Norte/ });
		await expect.element(teamRow.getByText('1 integrante activo')).toBeVisible();
		await expect.element(teamRow.getByText(second.name)).toBeVisible();
		await expect.element(teamRow.getByText(first.name)).not.toBeInTheDocument();
	});

	it('keeps team members visible if removal fails', async () => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(
			Response.json({ message: 'No se pudo actualizar el equipo.' }, { status: 500 })
		);
		await renderPage();
		await page.getByRole('tab', { name: 'Equipos', exact: true }).click();
		await page.getByRole('button', { name: 'Acciones para Cuadrilla Norte' }).click();
		await page.getByRole('menuitem', { name: 'Quitar integrantes' }).click();
		const dialog = page.getByRole('dialog');
		await dialog.getByRole('checkbox', { name: first.name }).click();
		await dialog.getByRole('button', { name: 'Continuar' }).click();
		await dialog.getByRole('button', { name: 'Confirmar retiro' }).click();
		await expect
			.element(dialog.getByRole('alert'))
			.toHaveTextContent('No se pudo actualizar el equipo.');
		await expect
			.element(page.getByRole('row', { name: /Cuadrilla Norte/ }).getByText(first.name))
			.toBeVisible();
	});

	it('keeps the person visible if deactivation fails, then removes them after retry', async () => {
		let attempts = 0;
		vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
			expect(String(input)).toContain('/members/deactivate');
			expect(JSON.parse(String(init?.body))).toEqual({ userId: second.id });
			attempts += 1;
			return attempts === 1
				? Response.json({ message: 'No se pudo desactivar.' }, { status: 500 })
				: Response.json({ success: true });
		});
		await renderPage();
		await page.getByRole('button', { name: `Acciones para ${second.name}` }).click();
		await page.getByRole('menuitem', { name: 'Quitar del workspace' }).click();
		const dialog = page.getByRole('dialog');
		await expect.element(page.getByRole('row', { name: new RegExp(second.name) })).toBeVisible();
		expect(attempts).toBe(0);
		await dialog.getByRole('button', { name: 'Sí, quitar persona' }).click();
		await expect.element(dialog.getByRole('alert')).toHaveTextContent('No se pudo desactivar.');
		await expect.element(page.getByRole('row', { name: new RegExp(second.name) })).toBeVisible();
		await dialog.getByRole('button', { name: 'Sí, quitar persona' }).click();
		await expect.element(dialog).not.toBeInTheDocument();
		await expect
			.element(page.getByRole('row', { name: new RegExp(second.name) }))
			.not.toBeInTheDocument();
		expect(attempts).toBe(2);
	});
});
