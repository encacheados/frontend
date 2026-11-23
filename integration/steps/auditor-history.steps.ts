import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { authenticate } from './common';

const { Given, When, Then } = createBdd();

Given(
	'que la auditora tiene una auditoría reciente de dos equipos y otra anterior de uno',
	async ({ page, request }) => {
		const response = await request.post('http://127.0.0.1:4174/__audits/seed');
		expect(response.ok()).toBeTruthy();
		await authenticate(page, 'auditor');
	}
);

Given('que la auditora no tiene auditorías', async ({ page }) => {
	await authenticate(page, 'auditor');
});

When('abre el inicio de su workspace', async ({ page }) => {
	await page.goto('/workspaces/workspace-1');
});

Then(
	've la auditoría más reciente con el total y el detalle de ambos equipos',
	async ({ page }) => {
		await expect(page.getByRole('heading', { name: 'Historial de auditorías' })).toBeVisible();
		await expect(page.getByLabel('Auditoría seleccionada')).toHaveValue(
			'00000000-0000-4000-8000-000000000002'
		);
		await expect(page.getByRole('heading', { name: 'Resumen de todos los equipos' })).toBeVisible();
		await expect(
			page.getByRole('img', { name: '2 de 4 asignaciones completadas a tiempo' })
		).toBeVisible();
		await expect(page.getByRole('heading', { name: 'Detalle por equipo' })).toBeVisible();
		await expect(page.getByRole('heading', { name: 'Operaciones' })).toBeVisible();
		await expect(page.getByRole('heading', { name: 'Zona Sur' })).toBeVisible();
		const operations = page.locator('details').filter({
			has: page.getByRole('heading', { name: 'Operaciones' })
		});
		const south = page.locator('details').filter({
			has: page.getByRole('heading', { name: 'Zona Sur' })
		});
		await expect(operations).not.toHaveAttribute('open');
		await operations.locator('summary').click();
		await expect(operations).toHaveAttribute('open');
		await expect(
			operations.getByRole('img', {
				name: '1 de 2 asignaciones de Operaciones completadas a tiempo'
			})
		).toBeVisible();
		await south.locator('summary').click();
		await expect(
			south.getByRole('img', { name: '1 de 2 asignaciones de Zona Sur completadas a tiempo' })
		).toBeVisible();
	}
);

When('selecciona la auditoría anterior en el historial', async ({ page }) => {
	await page
		.getByLabel('Auditoría seleccionada')
		.selectOption('00000000-0000-4000-8000-000000000001');
});

Then('ve el resultado del equipo anterior sin detalle por colaborador', async ({ page }) => {
	await expect(page.getByLabel('Auditoría seleccionada')).toHaveValue(
		'00000000-0000-4000-8000-000000000001'
	);
	await expect(page.getByRole('heading', { name: 'Operaciones' })).toBeVisible();
	await expect(
		page.getByRole('img', { name: '1 de 2 asignaciones completadas a tiempo' })
	).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Detalle por equipo' })).toHaveCount(0);
	await expect(page.getByRole('heading', { name: 'Detalle por colaborador' })).toHaveCount(0);
});

Then('ve que aún no tiene auditorías', async ({ page }) => {
	await expect(page.getByRole('heading', { name: 'Aún no tienes auditorías' })).toBeVisible();
	await expect(page.getByLabel('Auditoría seleccionada')).toHaveCount(0);
});
