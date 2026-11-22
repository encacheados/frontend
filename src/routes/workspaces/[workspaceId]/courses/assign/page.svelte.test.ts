import '../../../../../app.css';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import AssignmentPage from './+page.svelte';
import { workspaceContextMock } from '#lib/mocks/workspace-context.ts';
import { workspaceCoursesMock } from '#lib/mocks/course-management.ts';
import { workspaceMembersMock } from '#lib/mocks/workspace-members.ts';
import { workspaceTeamsMock } from '#lib/mocks/team-management.ts';
import type { AssignableTeamsByCourse } from '#lib/types/course-assignment.ts';

const courseId = workspaceCoursesMock[0].id;
const teamId = workspaceTeamsMock[0].id;
const assignableTeams: AssignableTeamsByCourse = {
	[courseId]: [
		{
			teamId,
			name: workspaceTeamsMock[0].name,
			pendingMembersCount: 1,
			hasCourse: false,
			dueAt: null
		}
	]
};
const assignmentBodies: Array<Record<string, unknown>> = [];

const realFetch = globalThis.fetch;
beforeEach(() => {
	assignmentBodies.length = 0;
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
		assignmentBodies.push(body);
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

async function renderPage(eligibility = assignableTeams) {
	await render(AssignmentPage, {
		form: null,
		data: {
			workspaceContext: { ...structuredClone(workspaceContextMock), role: 'admin' },
			courseList: {
				courses: structuredClone(workspaceCoursesMock),
				total: workspaceCoursesMock.length
			},
			members: structuredClone(workspaceMembersMock),
			teamList: { teams: structuredClone(workspaceTeamsMock) },
			assignableTeams: structuredClone(eligibility)
		},
		params: { workspaceId: 'workspace-demo' }
	});
}

describe('Course assignment', () => {
	it('does not offer teams omitted by backend eligibility', async () => {
		await renderPage({ [courseId]: [] });
		await page.getByRole('tab', { name: 'Equipo de colaboradores' }).click();
		await page.getByRole('combobox', { name: 'Curso publicado' }).selectOptions(courseId);
		await expect
			.element(
				page
					.getByRole('combobox', { name: 'Equipo', exact: true })
					.getByRole('option', { name: /Equipo de operaciones/ })
			)
			.not.toBeInTheDocument();
		await expect
			.element(page.getByText('No hay equipos disponibles para este curso.'))
			.toBeVisible();
	});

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

	it('only offers eligible teams and requires at least 24 hours for a new deadline', async () => {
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
		const deadline = page.getByLabelText('Fecha y hora límite');
		const minimum = document.querySelector<HTMLInputElement>('#assignment-deadline')?.min;
		expect(minimum).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/);
		await deadline.fill('2000-01-01T12:00');
		expect(
			document.querySelector<HTMLInputElement>('#assignment-deadline')?.validity.rangeUnderflow
		).toBe(true);
		await deadline.fill(minimum!);
		await page.getByRole('button', { name: 'Continuar', exact: true }).click();
		await expect
			.element(page.getByRole('heading', { name: 'Confirma la asignación' }))
			.toBeVisible();
		await page.getByRole('button', { name: 'Volver', exact: true }).click();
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
		expect(assignmentBodies).toEqual([{ operation: 'assign-team', courseId, teamId }]);
	});

	it('reuses the team deadline when assigning people who joined later', async () => {
		const dueAt = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
		await renderPage({
			[courseId]: [
				{ teamId, name: workspaceTeamsMock[0].name, pendingMembersCount: 1, hasCourse: true, dueAt }
			]
		});
		await page.getByRole('tab', { name: 'Equipo de colaboradores' }).click();
		await page.getByRole('combobox', { name: 'Curso publicado' }).selectOptions(courseId);
		await page.getByRole('combobox', { name: 'Equipo', exact: true }).selectOptions(teamId);
		await expect.element(page.getByLabelText('Fecha y hora límite')).not.toBeInTheDocument();
		await page.getByRole('button', { name: 'Continuar', exact: true }).click();
		await expect
			.element(page.getByText(/Las personas pendientes recibirán el plazo existente/))
			.toBeVisible();
		await page.getByRole('button', { name: 'Confirmar asignación' }).click();
		await expect
			.element(page.getByRole('status'))
			.toHaveTextContent('Asignaciones creadas: 1. Personas que ya tenían el curso: 0.');
		expect(assignmentBodies).toEqual([{ operation: 'assign-team', courseId, teamId }]);
	});
});
