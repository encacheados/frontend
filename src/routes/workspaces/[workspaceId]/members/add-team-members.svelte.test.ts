import '../../../../app.css';
import type { ComponentProps } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import MembersPage from './+page.svelte';
import { workspaceContextMock } from '#lib/mocks/workspace-context.ts';
import { workspaceMembersMock } from '#lib/mocks/workspace-members.ts';
import type { WorkspaceMember } from '#lib/types/workspace-members.ts';

const teamId = '55555555-5555-4555-8555-555555555555';
const newCollaborator: WorkspaceMember = {
	id: '33333333-3333-4333-8333-333333333333',
	name: 'Valentina Rojas',
	rut: '22222222-2',
	role: 'collaborator',
	active: true
};

afterEach(() => vi.restoreAllMocks());

async function openAddMembersDialog() {
	await page.viewport(1280, 900);
	const props: ComponentProps<typeof MembersPage> = {
		form: null,
		data: {
			teamList: {
				teams: [
					{
						id: teamId,
						name: 'Cuadrilla Norte',
						members: [
							{
								id: workspaceMembersMock[0].id,
								name: workspaceMembersMock[0].name,
								status: 'active'
							}
						]
					}
				]
			},
			workspaceContext: { ...structuredClone(workspaceContextMock), role: 'admin' },
			members: [...structuredClone(workspaceMembersMock), newCollaborator]
		},
		params: { workspaceId: 'workspace-demo' }
	};

	await render(MembersPage, props);
	await page.getByRole('tab', { name: 'Equipos', exact: true }).click();
	await page.getByRole('button', { name: 'Acciones para Cuadrilla Norte' }).click();
	await page.getByRole('menuitem', { name: 'Agregar integrantes' }).click();
	return page.getByRole('dialog');
}

describe('Add members to an existing team', () => {
	it('filters existing members and updates the team only after confirmation', async () => {
		const requests: Array<{ url: string; body: { teamId: string; membersIds: string[] } }> = [];
		vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
			const url = String(input);
			if (!url.endsWith('/members/teams/assign-members'))
				throw new Error(`Unexpected request: ${url}`);
			requests.push({ url, body: JSON.parse(String(init?.body)) });
			return Response.json({ success: true });
		});

		const dialog = await openAddMembersDialog();
		await expect.element(dialog).toBeVisible();
		await expect
			.element(dialog.getByRole('checkbox', { name: /Catalina Morales/ }))
			.not.toBeInTheDocument();
		await expect
			.element(dialog.getByRole('checkbox', { name: /Diego Soto/ }))
			.not.toBeInTheDocument();
		await expect.element(dialog.getByRole('checkbox', { name: /Valentina Rojas/ })).toBeVisible();

		await dialog.getByRole('button', { name: 'Agregar integrantes', exact: true }).click();
		await expect
			.element(dialog.getByRole('alert'))
			.toHaveTextContent('Selecciona al menos un colaborador.');
		expect(requests).toHaveLength(0);

		await dialog.getByRole('checkbox', { name: /Valentina Rojas/ }).click();
		await dialog.getByRole('button', { name: 'Agregar integrantes', exact: true }).click();
		await expect.element(dialog).not.toBeInTheDocument();
		expect(requests).toEqual([
			{
				url: '/workspaces/workspace-demo/members/teams/assign-members',
				body: { teamId, membersIds: [newCollaborator.id] }
			}
		]);
		const teamRow = page.getByRole('row', { name: /Cuadrilla Norte/ });
		await expect.element(teamRow.getByText('2 integrantes activos')).toBeVisible();
		await expect.element(teamRow.getByText('Valentina Rojas')).toBeVisible();

		await page.getByRole('button', { name: 'Acciones para Cuadrilla Norte' }).click();
		await page.getByRole('menuitem', { name: 'Agregar integrantes' }).click();
		await expect
			.element(page.getByRole('dialog').getByRole('checkbox', { name: /Valentina Rojas/ }))
			.not.toBeInTheDocument();
	});

	it('keeps the dialog and team unchanged after a server error, then allows retry', async () => {
		let attempts = 0;
		vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
			const url = String(input);
			if (!url.endsWith('/members/teams/assign-members'))
				throw new Error(`Unexpected request: ${url}`);
			attempts += 1;
			return attempts === 1
				? Response.json({ message: 'No se pudo actualizar el equipo.' }, { status: 500 })
				: Response.json({ success: true });
		});

		const dialog = await openAddMembersDialog();
		await dialog.getByRole('checkbox', { name: /Valentina Rojas/ }).click();
		await dialog.getByRole('button', { name: 'Agregar integrantes', exact: true }).click();
		await expect
			.element(dialog.getByRole('alert'))
			.toHaveTextContent('No se pudo actualizar el equipo.');
		await expect.element(dialog).toBeVisible();
		await expect
			.element(page.getByRole('row', { name: /Cuadrilla Norte/ }).getByText('1 integrante activo'))
			.toBeVisible();

		await dialog.getByRole('button', { name: 'Agregar integrantes', exact: true }).click();
		await expect.element(dialog).not.toBeInTheDocument();
		await expect
			.element(
				page.getByRole('row', { name: /Cuadrilla Norte/ }).getByText('2 integrantes activos')
			)
			.toBeVisible();
		expect(attempts).toBe(2);
	});
});
