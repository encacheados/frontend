import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { authenticate } from './common';

const { Given, When, Then } = createBdd();

Given('que el administrador abre las métricas del workspace', async ({ page }) => {
	await authenticate(page, 'admin');
	await page.goto('/workspaces/workspace-1/metrics');
	await expect(page.getByRole('heading', { name: 'Métricas del workspace' })).toBeVisible();
});

Then('ve el cumplimiento global y a los colaboradores con cursos asignados', async ({ page }) => {
	await expect(page.getByText('75%', { exact: true })).toBeVisible();
	await expect(page.getByRole('row', { name: /Carlos Colaborador/ })).toBeVisible();
	await expect(page.getByRole('row', { name: /Pedro Nuevo/ })).toBeVisible();
});

When('filtra los colaboradores por Operaciones', async ({ page }) => {
	await page.getByLabel('Filtrar por equipo').selectOption('team-1');
});

Then('solo ve a los colaboradores de Operaciones y puede abrir sus métricas', async ({ page }) => {
	await expect(page.getByRole('row', { name: /Carlos Colaborador/ })).toBeVisible();
	await expect(page.getByRole('row', { name: /Pedro Nuevo/ })).toHaveCount(0);
	await expect(page.getByRole('row', { name: /Lucía Sin Equipo/ })).toHaveCount(0);
	await expect(page.getByRole('link', { name: 'Ver métricas de Operaciones' })).toBeVisible();
});

When('abre las métricas de Operaciones', async ({ page }) => {
	await page.getByRole('link', { name: 'Ver métricas de Operaciones' }).click();
});

Then('ve el resumen, el avance por curso y sus integrantes', async ({ page }) => {
	await expect(page).toHaveURL(/\/metrics\/teams\/team-1$/);
	await expect(page.getByRole('img', { name: '1 de 2 asignaciones completadas' })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Avance por curso' })).toBeVisible();
	await expect(
		page.getByRole('progressbar', { name: 'Avance de Prevención de riesgos' })
	).toHaveAttribute('value', '75');
	await expect(page.getByRole('row', { name: /Carlos Colaborador/ })).toBeVisible();
});

When('abre el detalle de Carlos desde el equipo', async ({ page }) => {
	await page.getByRole('link', { name: 'Ver métricas de Carlos Colaborador' }).click();
});

Then('ve el dashboard individual y el avance de sus cursos', async ({ page }) => {
	await expect(page).toHaveURL(/\/metrics\/collaborators\/member-collaborator$/);
	await expect(page.getByRole('heading', { name: 'Carlos Colaborador' })).toBeVisible();
	await expect(page.getByRole('img', { name: '1 de 2 cursos completados' })).toBeVisible();
	await expect(
		page.getByRole('progressbar', { name: 'Avance de Prevención de riesgos' })
	).toHaveAttribute('value', '50');
});

Given('que un colaborador inicia sesión', async ({ page }) => {
	await authenticate(page, 'collaborator');
});

When('intenta abrir las métricas del workspace', async ({ page }) => {
	await page.goto('/workspaces/workspace-1/metrics');
});

Then('el acceso a las métricas de administración se rechaza', async ({ page }) => {
	await expect(page.getByRole('heading', { name: 'Métricas del workspace' })).toHaveCount(0);
	await expect(page.getByText('Esta sección está disponible para administradores.')).toBeVisible();
});

Then('no aparecen equipos ni colaboradores sin cursos asignados', async ({ page }) => {
	await expect(page.getByRole('link', { name: /Equipo sin cursos/ })).toHaveCount(0);
	await expect(page.getByRole('row', { name: /Lucía Sin Equipo/ })).toHaveCount(0);
	await expect(
		page.getByLabel('Filtrar por equipo').locator('option', { hasText: 'Equipo sin cursos' })
	).toHaveCount(0);
});

When('filtra los colaboradores por Zona Sur', async ({ page }) => {
	await page.getByLabel('Filtrar por equipo').selectOption('team-2');
});

Then('puede abrir el equipo aunque todavía no tenga plazos vencidos', async ({ page }) => {
	await expect(page.getByRole('row', { name: /Pedro Nuevo/ })).toBeVisible();
	await expect(page.getByRole('row', { name: /Carlos Colaborador/ })).toHaveCount(0);
	await expect(page.getByRole('link', { name: 'Ver métricas de Zona Sur' })).toBeVisible();
	await expect(page.getByRole('link', { name: /Zona Sur Sin plazos vencidos/ })).toBeVisible();
	await page.getByRole('link', { name: 'Ver métricas de Zona Sur' }).click();
	await expect(page).toHaveURL(/\/metrics\/teams\/team-2$/);
	await expect(page.getByRole('heading', { name: 'Avance por curso' })).toBeVisible();
});
