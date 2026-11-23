import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { authenticate } from './common';

const { Given, When, Then } = createBdd();

Given('que un equipo existente contiene colaboradores activos', async ({ page }) => {
	await authenticate(page, 'admin');
	await page.goto('/workspaces/workspace-1/members');
	await page.getByRole('tab', { name: 'Equipos' }).click();
});

When('el administrador agrega un colaborador disponible al equipo', async ({ page }) => {
	await page.getByRole('button', { name: 'Acciones para Operaciones' }).click();
	await page.getByText('Agregar integrantes', { exact: true }).click();
	await page.getByRole('checkbox', { name: /Pedro Nuevo/ }).check();
	await page.getByRole('button', { name: 'Agregar integrantes', exact: true }).last().click();
});

When('asigna un curso publicado a ese equipo', async ({ page }) => {
	await page.goto('/workspaces/workspace-1/courses/assign');
	await page.getByRole('tab', { name: 'Equipo de colaboradores' }).click();
	await page.getByLabel('Curso publicado').selectOption('course-2');
	await page.getByLabel('Equipo', { exact: true }).selectOption('team-1');
	await page.getByRole('button', { name: 'Continuar' }).click();
	await page.getByRole('button', { name: 'Confirmar asignación' }).click();
});

Then('el equipo muestra al nuevo integrante', async ({ page }) => {
	await page.goto('/workspaces/workspace-1/members');
	await page.getByRole('tab', { name: 'Equipos' }).click();
	await expect(
		page.getByRole('tabpanel', { name: 'Equipos' }).getByText('Pedro Nuevo').first()
	).toBeVisible();
});

Then('el colaborador agregado recibe la asignación del curso', async ({ page }) => {
	await authenticate(page, 'collaborator');
	await page.goto('/workspaces/workspace-1');
	await expect(page.getByRole('heading', { name: 'Prevención de riesgos' }).first()).toBeVisible();
});
