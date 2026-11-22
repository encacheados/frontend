import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { authenticate } from './common';

const { Given, When, Then } = createBdd();
const mockApi = 'http://127.0.0.1:4174';

Given('que el administrador abre la creación de auditorías', async ({ page }) => {
	await authenticate(page, 'admin');
	await page.goto('/workspaces/workspace-1/audits');
	await expect(page.getByRole('heading', { name: 'Crear auditoría' })).toBeVisible();
});

Then('solo se ofrecen cursos publicados con equipos auditables', async ({ page }) => {
	const courses = page.getByLabel('Curso', { exact: true });
	await expect(courses.locator('option')).toHaveCount(2);
	await expect(courses.locator('option', { hasText: 'Prevención de riesgos' })).toHaveCount(1);
	await expect(courses.locator('option', { hasText: 'Inducción de seguridad' })).toHaveCount(0);
});

When('selecciona el curso auditable', async ({ page }) => {
	await page.getByLabel('Curso', { exact: true }).selectOption('course-2');
});

Then('aparecen los equipos que tienen el curso y colaboradores activos', async ({ page }) => {
	await expect(page.getByRole('checkbox', { name: /Operaciones/ })).toBeVisible();
	await expect(page.getByRole('checkbox', { name: /Zona Sur/ })).toBeVisible();
	await expect(page.getByText('2 colaboradores activos')).toHaveCount(0);
});

When('selecciona dos equipos y una auditora activa', async ({ page }) => {
	await page.getByRole('checkbox', { name: /Operaciones/ }).check();
	await page.getByRole('checkbox', { name: /Zona Sur/ }).check();
	await page.getByLabel('Auditor destinatario').selectOption('member-auditor');
	await expect(page.getByText('2 equipos seleccionados')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Crear auditoría' })).toBeEnabled();
});

When('selecciona un equipo y una auditora activa', async ({ page }) => {
	await page.getByRole('checkbox', { name: /Operaciones/ }).check();
	await page.getByLabel('Auditor destinatario').selectOption('member-auditor');
});

When('ese equipo deja de ser auditable antes de guardar', async ({ request }) => {
	const response = await request.post(`${mockApi}/__audits/revoke-team`, {
		data: { teamId: 'team-1' }
	});
	expect(response.ok()).toBeTruthy();
});

When('crea la auditoría', async ({ page }) => {
	await page.getByRole('button', { name: 'Crear auditoría' }).click();
});

When('intenta crear la auditoría', async ({ page }) => {
	await page.getByRole('button', { name: 'Crear auditoría' }).click();
});

Then(
	've la confirmación y el backend registra exactamente su selección',
	async ({ page, request }) => {
		await expect(page.getByRole('status')).toContainText('Auditoría creada correctamente');
		await expect(page.getByRole('status')).toContainText('Daniela Auditora');
		const response = await request.get(`${mockApi}/__audits`);
		const { audits } = await response.json();
		expect(audits).toHaveLength(1);
		expect(audits[0]).toMatchObject({
			auditor: { id: 'member-auditor' },
			course: { id: 'course-2' },
			teams: [{ id: 'team-1' }, { id: 'team-2' }]
		});
		await expect(page.getByRole('button', { name: 'Crear auditoría' })).toBeDisabled();
	}
);

Then(
	'se le pide revisar las opciones actualizadas y no se crea una auditoría',
	async ({ page, request }) => {
		await expect(page.getByRole('alert')).toContainText('Actualizamos las opciones');
		await expect(page.getByRole('checkbox', { name: /Operaciones/ })).toHaveCount(0);
		await expect(page.getByRole('checkbox', { name: /Zona Sur/ })).toBeVisible();
		await expect(page.getByText('0 equipos seleccionados')).toBeVisible();
		await expect(page.getByRole('button', { name: 'Crear auditoría' })).toBeDisabled();
		const response = await request.get(`${mockApi}/__audits`);
		const { audits } = await response.json();
		expect(audits).toHaveLength(0);
	}
);
