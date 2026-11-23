import '../../../../app.css';
import type { ComponentProps } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import MembersPage from './+page.svelte';
import { workspaceContextMock } from '#lib/mocks/workspace-context.ts';
import { registeredPeopleMock, workspaceMembersMock } from '#lib/mocks/workspace-members.ts';

const realFetch = globalThis.fetch;
beforeEach(() => {
	const teamNames = new Set<string>();
	vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
		const url = String(input);
		if (url.includes('/members/lookup?')) {
			const rut = new URL(url, location.origin).searchParams
				.get('rut')!
				.replace(/[.\s-]/g, '')
				.toUpperCase();
			const person = registeredPeopleMock.find(
				(item) => item.rut.replace('-', '').toUpperCase() === rut
			);
			return person
				? Response.json(person)
				: Response.json({ message: 'No existe un usuario con ese rut' }, { status: 404 });
		}
		if (url.endsWith('/members/assign')) {
			const body = JSON.parse(String(init?.body));
			const person = registeredPeopleMock.find((item) => item.rut === body.rut);
			return Response.json({ ...person, role: body.role, active: true }, { status: 201 });
		}
		if (url.endsWith('/courses/manage')) {
			const body = JSON.parse(String(init?.body));
			if (teamNames.has(body.name))
				return Response.json({ message: 'Duplicate name' }, { status: 409 });
			teamNames.add(body.name);
			return Response.json({
				id: '66666666-aaaa-4666-8666-666666666666',
				name: body.name,
				members: body.membersIds
			});
		}
		return realFetch(input, init);
	});
});
afterEach(() => vi.restoreAllMocks());

async function openForm() {
	await page.viewport(1280, 900);
	const props: ComponentProps<typeof MembersPage> = {
		form: null,
		data: {
			teamList: { teams: [] },
			workspaceContext: { ...structuredClone(workspaceContextMock), role: 'admin' },
			members: structuredClone(workspaceMembersMock)
		},
		params: { workspaceId: 'workspace-demo' }
	};
	await render(MembersPage, props);
	await page.getByRole('button', { name: 'Agregar persona', exact: true }).click();
	await expect.element(page.getByRole('dialog')).toBeVisible();
}

function tableRows() {
	return document.querySelectorAll('tbody tr');
}

describe('Workspace member assignment', () => {
	it('creates a team from active collaborators and rejects a duplicate team name', async () => {
		await openForm();
		await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
		await page.getByRole('tab', { name: 'Equipos', exact: true }).click();
		await page.getByRole('button', { name: 'Crear equipo', exact: true }).click();
		const dialog = page.getByRole('dialog');
		await expect
			.element(dialog.getByRole('checkbox', { name: /Diego Soto/ }))
			.not.toBeInTheDocument();
		await dialog.getByRole('textbox', { name: 'Nombre del equipo' }).fill('Equipo de ventas');
		await dialog.getByRole('button', { name: 'Crear equipo', exact: true }).click();
		await expect
			.element(page.getByRole('alert'))
			.toHaveTextContent('Selecciona al menos un colaborador para este equipo.');
		await dialog.getByRole('checkbox', { name: /Catalina Morales/ }).click();
		await dialog.getByRole('button', { name: 'Crear equipo', exact: true }).click();
		await expect.element(dialog).not.toBeInTheDocument();
		await expect
			.element(page.getByRole('rowheader', { name: 'Equipo de ventas', exact: true }))
			.toBeVisible();
		await page.getByRole('button', { name: 'Crear equipo', exact: true }).click();
		await dialog.getByRole('textbox', { name: 'Nombre del equipo' }).fill('Equipo de ventas');
		await dialog.getByRole('checkbox', { name: /Catalina Morales/ }).click();
		await dialog.getByRole('button', { name: 'Crear equipo', exact: true }).click();
		await expect
			.element(page.getByRole('alert'))
			.toHaveTextContent('Ya existe un equipo con ese nombre en el workspace.');
	});
	it('rejects invalid input and distinguishes an unregistered person from an existing member', async () => {
		await openForm();
		const rut = page.getByRole('textbox', { name: 'RUT de la persona' });
		const next = page.getByRole('button', { name: 'Continuar', exact: true });
		await rut.fill('12345678-0');
		await next.click();
		await expect
			.element(page.getByRole('alert'))
			.toHaveTextContent('Ingresa un RUT válido, incluyendo su dígito verificador.');

		await rut.fill('99999999-9');
		await next.click();
		await expect
			.element(page.getByRole('alert'))
			.toHaveTextContent('Selecciona el rol que tendrá la persona en este workspace.');
		await page.getByRole('radio', { name: /Instructor/ }).click();
		await next.click();
		await expect
			.element(page.getByRole('alert'))
			.toHaveTextContent(
				'No hay una persona registrada con este RUT. Pídele que se registre en Trace antes de agregarla.'
			);

		await rut.fill('12.345.678-5');
		await next.click();
		await expect
			.element(page.getByRole('alert'))
			.toHaveTextContent(
				'Esta persona ya pertenece al workspace como colaborador. No puedes agregarla nuevamente ni asignarle otro rol desde este formulario.'
			);
		await expect
			.element(page.getByRole('button', { name: 'Confirmar asignación', exact: true }))
			.not.toBeInTheDocument();
		expect(tableRows()).toHaveLength(2);
		expect(tableRows()[0].textContent).toContain('Colaborador');
	});

	it.each([
		{ rut: '22.222.222-2', name: 'Valentina Rojas', role: 'Colaborador', otherRole: 'Instructor' },
		{ rut: '8.765.432-k', name: 'Tomás Herrera', role: 'Instructor', otherRole: 'Colaborador' },
		{ rut: '22.222.222-2', name: 'Valentina Rojas', role: 'Auditor', otherRole: 'Instructor' }
	])(
		'adds $role only after confirmation and prevents a second role for the same person',
		async ({ rut, name, role, otherRole }) => {
			await openForm();
			await page.getByRole('textbox', { name: 'RUT de la persona' }).fill(rut);
			await page.getByRole('radio', { name: new RegExp(role) }).click();
			await page.getByRole('button', { name: 'Continuar', exact: true }).click();
			await expect.element(page.getByRole('dialog').getByText(name, { exact: true })).toBeVisible();
			expect(tableRows()).toHaveLength(2);
			expect(document.querySelector('tbody')?.textContent).not.toContain(name);

			await page.getByRole('button', { name: 'Confirmar asignación', exact: true }).click();
			await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
			await expect
				.element(page.getByRole('status'))
				.toHaveTextContent(`${name} fue agregado al workspace correctamente.`);
			const row = page.getByRole('row', { name: new RegExp(name) });
			await expect.element(row.getByRole('cell', { name: role, exact: true })).toBeVisible();
			expect(tableRows()).toHaveLength(3);

			await page.getByRole('button', { name: 'Agregar persona', exact: true }).click();
			await page.getByRole('textbox', { name: 'RUT de la persona' }).fill(rut);
			await page.getByRole('radio', { name: new RegExp(otherRole) }).click();
			await page.getByRole('button', { name: 'Continuar', exact: true }).click();
			await expect
				.element(page.getByRole('alert'))
				.toHaveTextContent(
					`Esta persona ya pertenece al workspace como ${role.toLowerCase()}. No puedes agregarla nuevamente ni asignarle otro rol desde este formulario.`
				);
			expect(tableRows()).toHaveLength(3);
			expect(tableRows()[2].textContent).toContain(role);
		}
	);

	it('preserves entered data when cancelling exit and discards it without assigning when exit is confirmed', async () => {
		await openForm();
		await page.getByRole('textbox', { name: 'RUT de la persona' }).fill('22222222-2');
		await page.getByRole('radio', { name: /Instructor/ }).click();
		await page.getByRole('button', { name: 'Cerrar formulario' }).click();
		await expect
			.element(page.getByRole('heading', { name: '¿Salir sin agregar a la persona?' }))
			.toBeVisible();
		await page.getByRole('button', { name: 'Seguir completando' }).click();
		await expect
			.element(page.getByRole('textbox', { name: 'RUT de la persona' }))
			.toHaveValue('22222222-2');
		await expect.element(page.getByRole('radio', { name: /Instructor/ })).toBeChecked();
		await userEvent.keyboard('{Escape}');
		await page.getByRole('button', { name: 'Salir sin guardar' }).click();
		await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
		expect(tableRows()).toHaveLength(2);
		await page.getByRole('button', { name: 'Agregar persona', exact: true }).click();
		await expect.element(page.getByRole('textbox', { name: 'RUT de la persona' })).toHaveValue('');
		await expect.element(page.getByRole('radio', { name: /Instructor/ })).not.toBeChecked();
	});
});
