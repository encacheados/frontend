import '../../../app.css';
import { describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import type { AuditDetail, AuditListItem } from '#lib/types/audits.ts';
import AuditorHome from './AuditorHome.svelte';

vi.mock('$app/navigation', () => ({ goto: vi.fn() }));
vi.mock('$app/paths', () => ({
	resolve: (path: string, params: { workspaceId: string }) =>
		path.replace('[workspaceId]', params.workspaceId)
}));

const emptyCounts = {
	assigned: 0,
	completedOnTime: 0,
	completedLate: 0,
	overdueIncomplete: 0,
	active: 0
};

const audits: AuditListItem[] = [
	{
		id: 'audit-2',
		capturedAt: '2026-11-22T12:00:00.000Z',
		courses: [{ id: 'course-1', title: 'Seguridad en obra' }],
		teams: [
			{ id: 'team-north', name: 'Equipo Norte' },
			{ id: 'team-south', name: 'Equipo Sur' }
		]
	}
];

const detail: AuditDetail = {
	id: 'audit-2',
	capturedAt: audits[0].capturedAt,
	aggregate: {
		uniqueMemberCount: 2,
		summary: { ...emptyCounts, assigned: 2, completedOnTime: 1, active: 1 },
		compliancePercentage: 50
	},
	targets: [
		{
			team: { id: 'team-north', name: 'Equipo Norte' },
			course: { id: 'course-1', title: 'Seguridad en obra', courseVersionId: 'version-1' },
			dueAt: null,
			summary: emptyCounts,
			compliancePercentage: null
		},
		{
			team: { id: 'team-south', name: 'Equipo Sur' },
			course: { id: 'course-1', title: 'Seguridad en obra', courseVersionId: 'version-1' },
			dueAt: '2026-12-01T20:00:00.000Z',
			summary: { ...emptyCounts, assigned: 2, completedOnTime: 1, active: 1 },
			compliancePercentage: 50
		}
	]
};

describe('Inicio del auditor', () => {
	it('muestra un estado vacío cuando aún no hay auditorías', async () => {
		await render(AuditorHome, {
			userName: 'Andrea',
			workspaceId: 'workspace-1',
			audits: [],
			detail: null
		});

		await expect
			.element(page.getByRole('heading', { name: 'Aún no tienes auditorías' }))
			.toBeVisible();
		await expect.element(page.getByLabelText('Auditoría seleccionada')).not.toBeInTheDocument();
	});

	it('abre cada equipo por separado y muestra sin datos cuando no hay asignaciones', async () => {
		await render(AuditorHome, {
			userName: 'Andrea',
			workspaceId: 'workspace-1',
			audits,
			detail
		});

		const panels = document.querySelectorAll<HTMLDetailsElement>('details');
		expect(panels).toHaveLength(2);
		expect(panels[0].open).toBe(false);
		expect(panels[1].open).toBe(false);

		await page.getByRole('heading', { name: 'Equipo Norte' }).click();
		expect(panels[0].open).toBe(true);
		expect(panels[1].open).toBe(false);
		await expect.element(page.getByText('Sin datos')).toBeVisible();
		await expect
			.element(
				page.getByRole('img', { name: '0 de 0 asignaciones de Equipo Norte completadas a tiempo' })
			)
			.toBeVisible();
		expect(panels[0].textContent).not.toContain('NaN');
		await page.getByRole('heading', { name: 'Equipo Sur' }).click();
		expect(panels[0].open).toBe(true);
		expect(panels[1].open).toBe(true);
	});
});
