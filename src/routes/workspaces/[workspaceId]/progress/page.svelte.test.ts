import '../../../../app.css';
import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import ProgressPage from './+page.svelte';
import { workspaceContextMock } from '#lib/mocks/workspace-context.ts';
import type { PersonalMetrics } from '#lib/types/metrics.ts';

const metrics: PersonalMetrics = {
	summary: { assigned: 3, completed: 1, overdueIncomplete: 1, active: 1 },
	courses: [
		{
			courseId: 'course-1',
			courseVersionId: 'version-1',
			assignmentId: '1',
			title: 'Seguridad en obra',
			state: 'active',
			completedModules: 2,
			totalModules: 4,
			progressPercentage: 50,
			dueAt: '2026-12-01T20:00:00.000Z'
		},
		{
			courseId: 'course-2',
			courseVersionId: 'version-2',
			assignmentId: '2',
			title: 'Uso de EPP',
			state: 'overdue_incomplete',
			completedModules: 1,
			totalModules: 3,
			progressPercentage: 33,
			dueAt: '2026-11-01T20:00:00.000Z'
		}
	]
};

function props(data: PersonalMetrics) {
	return {
		form: null,
		params: { workspaceId: 'workspace-demo' },
		data: {
			workspaceContext: { ...structuredClone(workspaceContextMock), role: 'collaborator' as const },
			metrics: data
		}
	};
}

describe('Mi progreso', () => {
	it('shows the backend summary and module progress for each course', async () => {
		await render(ProgressPage, props(metrics));

		await expect.element(page.getByRole('heading', { name: 'Mi progreso' })).toBeVisible();
		await expect
			.element(page.getByRole('img', { name: '1 de 3 cursos completados' }))
			.toBeVisible();
		const completionChart = document.querySelector<HTMLElement>(
			'[role="img"][aria-label="1 de 3 cursos completados"]'
		);
		expect(completionChart).not.toBeNull();
		expect(getComputedStyle(completionChart!).backgroundImage).toContain('conic-gradient');
		await expect
			.element(page.getByText('Vencidos sin completar', { exact: true }).first())
			.toBeVisible();
		await expect.element(page.getByText('Módulos completados: 2 de 4')).toBeVisible();
		await expect
			.element(page.getByRole('progressbar', { name: 'Avance de Seguridad en obra' }))
			.toHaveValue(50);
		await expect.element(page.getByText('Uso de EPP')).toBeVisible();
		await expect.element(page.getByText('Vencido sin completar')).toBeVisible();
	});

	it('shows an empty state without dividing by zero', async () => {
		await render(
			ProgressPage,
			props({
				summary: { assigned: 0, completed: 0, overdueIncomplete: 0, active: 0 },
				courses: []
			})
		);

		await expect
			.element(page.getByRole('img', { name: '0 de 0 cursos completados' }))
			.toBeVisible();
		await expect.element(page.getByText('Aún no tienes cursos asignados')).toBeVisible();
		await expect.element(page.getByRole('progressbar')).not.toBeInTheDocument();
	});
});
