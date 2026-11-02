import '../../../../../app.css';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import AssignmentPage from './+page.svelte';
import { workspaceContextMock } from '#lib/mocks/workspace-context.ts';
import { workspaceCoursesMock } from '#lib/mocks/course-management.ts';
import { workspaceMembersMock } from '#lib/mocks/workspace-members.ts';
import { workspaceTeamsMock } from '#lib/mocks/team-management.ts';

const realFetch = globalThis.fetch;
beforeEach(() => {
	let assignments = 0;
	vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
		if (!String(input).endsWith('/courses/manage')) return realFetch(input, init);
		const body = JSON.parse(String(init?.body));
		if (body.operation === 'assign-instructor')
			return Response.json({
				courseId: body.courseId,
				instructor: { id: workspaceMembersMock[1].id, name: workspaceMembersMock[1].name }
			});
		const first = assignments++ === 0;
		return Response.json({
			courseId: body.courseId,
			teamId: body.teamId,
			dueAt: body.dueAt ?? null,
			createdAssignmentsCount: first ? 1 : 0,
			skippedAssignmentsCount: first ? 0 : 1
		});
	});
});
afterEach(() => vi.restoreAllMocks());

async function renderPage() {
	await render(AssignmentPage, {
		form: null,
		data: {
			workspaceContext: { ...structuredClone(workspaceContextMock), role: 'admin' },
			courseList: {
				courses: structuredClone(workspaceCoursesMock),
				total: workspaceCoursesMock.length
			},
			members: structuredClone(workspaceMembersMock),
			teamList: { teams: structuredClone(workspaceTeamsMock) }
		},
		params: { workspaceId: 'workspace-demo' }
	});
}

describe('Course assignment', () => {
	it('assigns an instructor only after confirmation and removes the assigned course from the options', async () => {
		await renderPage();
		const course = page.getByRole('combobox', { name: 'Curso', exact: true });
		await expect
			.element(course.getByRole('option', { name: 'Inducción de seguridad', exact: true }))
			.not.toBeInTheDocument();
		await course.selectOptions(workspaceCoursesMock[1].id);
		await page
			.getByRole('combobox', { name: 'Instructor', exact: true })
			.selectOptions(workspaceMembersMock[1].id);
		await page.getByRole('button', { name: 'Continuar', exact: true }).click();
		await expect
			.element(page.getByRole('heading', { name: 'Confirma la asignación' }))
			.toBeVisible();
		await expect.element(page.getByRole('status')).toHaveTextContent('');
		await page.getByRole('button', { name: 'Volver', exact: true }).click();
		await expect.element(course).toHaveValue(workspaceCoursesMock[1].id);
		await page.getByRole('button', { name: 'Continuar', exact: true }).click();
		await page.getByRole('button', { name: 'Confirmar asignación' }).click();
		await expect
			.element(page.getByRole('status'))
			.toHaveTextContent('Diego Soto fue asignado al curso correctamente.');
		await expect
			.element(course.getByRole('option', { name: 'Protección de datos personales', exact: true }))
			.not.toBeInTheDocument();
	});

	it('rejects a past deadline and reports skipped people when the team receives the same course twice', async () => {
		await renderPage();
		await page.getByRole('tab', { name: 'Equipo de colaboradores' }).click();
		const course = page.getByRole('combobox', { name: 'Curso publicado' });
		await expect
			.element(course.getByRole('option', { name: 'Protección de datos personales', exact: true }))
			.not.toBeInTheDocument();
		await course.selectOptions(workspaceCoursesMock[0].id);
		await page
			.getByRole('combobox', { name: 'Equipo', exact: true })
			.selectOptions(workspaceTeamsMock[0].id);
		await page.getByRole('checkbox', { name: 'Definir un plazo para completar el curso' }).click();
		await page.getByLabelText('Fecha y hora límite').fill('2000-01-01T12:00');
		await page.getByRole('button', { name: 'Continuar', exact: true }).click();
		await expect
			.element(page.getByRole('alert'))
			.toHaveTextContent('Selecciona una fecha y hora futuras para el plazo.');
		await page.getByRole('checkbox', { name: 'Definir un plazo para completar el curso' }).click();
		await page.getByRole('button', { name: 'Continuar', exact: true }).click();
		await expect
			.element(page.getByRole('heading', { name: 'Confirma la asignación' }))
			.toBeVisible();
		await expect.element(page.getByRole('status')).toHaveTextContent('');
		await page.getByRole('button', { name: 'Confirmar asignación' }).click();
		await expect
			.element(page.getByRole('status'))
			.toHaveTextContent('Asignaciones creadas: 1. Personas que ya tenían el curso: 0.');
		await course.selectOptions(workspaceCoursesMock[0].id);
		await page
			.getByRole('combobox', { name: 'Equipo', exact: true })
			.selectOptions(workspaceTeamsMock[0].id);
		await page.getByRole('button', { name: 'Continuar', exact: true }).click();
		await page.getByRole('button', { name: 'Confirmar asignación' }).click();
		await expect
			.element(page.getByRole('status'))
			.toHaveTextContent('Asignaciones creadas: 0. Personas que ya tenían el curso: 1.');
	});
});
