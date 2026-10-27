import '../../../../../app.css';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Page from './+page.svelte';
import type { PageData } from './$types';

const data: PageData = {
	workspaceContext: {
		user: { id: 'user-test', name: 'Ana Pérez' },
		workspace: {
			id: 'workspace-test',
			name: 'Equipo de prueba',
			organization: { id: 'org-test', name: 'Empresa de prueba' }
		}
	},
	summary: { activeCourses: 7, draftCourses: 2, enrolledPeople: 35, compliancePercentage: 64 },
	deadlines: [
		{ id: 'a', courseId: 'course-a', courseName: 'Curso inicial', dueDate: '2026-10-20' },
		{ id: 'b', courseId: 'course-b', courseName: 'Segundo curso', dueDate: '2026-10-20' },
		{ id: 'c', courseId: 'course-c', courseName: 'Curso siguiente', dueDate: '2026-10-23' }
	],
	teamCompliance: [{ teamId: 'team-test', teamName: 'Ventas', compliancePercentage: 64 }]
};

describe('Home de administrador', () => {
	it('presenta el saludo y las métricas recibidas', async () => {
		const screen = await render(Page, { data, params: { workspaceId: 'workspace-test' } });

		await expect
			.element(screen.getByRole('heading', { name: 'Bienvenido, Ana Pérez' }))
			.toBeVisible();
		for (const [title, value] of [
			['Cursos activos', '7'],
			['En preparación', '2'],
			['Personas inscritas', '35'],
			['Cumplimiento global', '64%']
		]) {
			const heading = screen.getByRole('heading', { name: title, exact: true }).element();
			const card = heading.closest('[data-slot="card"]');
			expect(card).not.toBeNull();
			expect(card?.querySelector('[data-slot="card-content"]')?.textContent?.trim()).toBe(value);
		}
	});

	it('reemplaza los vencimientos al seleccionar otra fecha', async () => {
		const screen = await render(Page, { data, params: { workspaceId: 'workspace-test' } });
		await expect.element(screen.getByText('Curso inicial', { exact: true })).toBeVisible();
		await expect.element(screen.getByText('Segundo curso', { exact: true })).toBeVisible();
		await expect
			.element(screen.getByText('Curso siguiente', { exact: true }))
			.not.toBeInTheDocument();

		await screen.getByRole('button', { name: /23 de octubre de 2026/ }).click();

		await expect.element(screen.getByText('Curso siguiente', { exact: true })).toBeVisible();
		await expect
			.element(screen.getByText('Curso inicial', { exact: true }))
			.not.toBeInTheDocument();
		await expect
			.element(screen.getByText('Segundo curso', { exact: true }))
			.not.toBeInTheDocument();
	});

	it('distingue una fecha sin vencimientos de no tener fecha seleccionada', async () => {
		const screen = await render(Page, { data, params: { workspaceId: 'workspace-test' } });
		const emptyDay = screen.getByRole('button', { name: /22 de octubre de 2026/ });
		await emptyDay.click();
		await expect.element(screen.getByText('No hay vencimientos para esta fecha.')).toBeVisible();
		await expect
			.element(screen.getByText('Curso inicial', { exact: true }))
			.not.toBeInTheDocument();

		await emptyDay.click();
		await expect.element(screen.getByText('Selecciona una fecha en el calendario.')).toBeVisible();
		await expect
			.element(screen.getByText('No hay vencimientos para esta fecha.'))
			.not.toBeInTheDocument();
	});
});
