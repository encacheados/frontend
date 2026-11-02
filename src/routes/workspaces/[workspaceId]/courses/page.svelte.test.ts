import '../../../../app.css';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import CoursesPage from './+page.svelte';
import { workspaceContextMock } from '#lib/mocks/workspace-context.ts';
import { workspaceCoursesMock } from '#lib/mocks/course-management.ts';

const realFetch = globalThis.fetch;
beforeEach(() => {
	vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
		if (!String(input).endsWith('/courses/manage')) return realFetch(input, init);
		const body = JSON.parse(String(init?.body));
		if (workspaceCoursesMock.some((course) => course.title === body.title))
			return Response.json({ message: 'Duplicate title' }, { status: 409 });
		return Response.json(
			{ id: '55555555-aaaa-4555-8555-555555555555', title: body.title },
			{ status: 201 }
		);
	});
});
afterEach(() => vi.restoreAllMocks());

describe('Course management', () => {
	it('hides retired courses, rejects duplicate titles and adds a new draft to the list', async () => {
		await render(CoursesPage, {
			form: null,
			data: {
				workspaceContext: { ...structuredClone(workspaceContextMock), role: 'admin' },
				courseList: {
					courses: structuredClone(workspaceCoursesMock),
					total: workspaceCoursesMock.length
				}
			},
			params: { workspaceId: 'workspace-demo' }
		});
		await expect
			.element(page.getByRole('row', { name: /Protocolo anterior/ }))
			.not.toBeInTheDocument();
		await page.getByRole('button', { name: 'Crear curso', exact: true }).click();
		const dialog = page.getByRole('dialog');
		await dialog.getByRole('textbox', { name: 'Título del curso' }).fill('Inducción de seguridad');
		await dialog
			.getByRole('spinbutton', { name: 'Puntaje de aprobación (%)', exact: true })
			.fill('70');
		await dialog.getByRole('button', { name: 'Crear curso', exact: true }).click();
		await expect
			.element(page.getByRole('alert'))
			.toHaveTextContent('Ya existe un curso con ese título en el workspace.');
		await dialog.getByRole('textbox', { name: 'Título del curso' }).fill('  Atención al cliente  ');
		await dialog.getByRole('checkbox', { name: 'Sin límite de intentos' }).click();
		await dialog.getByRole('spinbutton', { name: 'Máximo de intentos' }).fill('3');
		await dialog.getByRole('button', { name: 'Crear curso', exact: true }).click();
		await expect.element(dialog).not.toBeInTheDocument();
		const row = page.getByRole('row', { name: /Atención al cliente/ });
		await expect.element(row.getByRole('cell', { name: 'Borrador', exact: true })).toBeVisible();
		await expect.element(row.getByRole('cell', { name: 'Sin asignar', exact: true })).toBeVisible();
		await expect
			.element(page.getByRole('status'))
			.toHaveTextContent('El curso "Atención al cliente" fue creado correctamente.');
	});
});
