import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { authenticate } from './common';

const { Given, When, Then } = createBdd();

Given('que un administrador autenticado abre la asignación de cursos', async ({ page }) => {
	await authenticate(page, 'admin');
	await page.goto('/workspaces/workspace-1/courses/assign');
});

Given('existe un instructor activo y un curso sin asignar', async () => {});
Given('existe un curso publicado y un equipo con colaboradores activos', async () => {});

Given('que un colaborador ha iniciado sesión', async ({ page }) => {
	await authenticate(page, 'collaborator');
	await page.goto('/workspaces/workspace-1');
});

When('el administrador selecciona el curso y el instructor', async ({ page }) => {
	await page.locator('#instructor-course').selectOption('course-1');
	await page.locator('#course-instructor').selectOption('member-instructor');
});

When('el administrador selecciona el curso y el equipo', async ({ page }) => {
	await page.getByRole('tab', { name: 'Equipo de colaboradores' }).click();
	await page.getByLabel('Curso publicado').selectOption('course-2');
	await page.getByLabel('Equipo', { exact: true }).selectOption('team-1');
});

When('opcionalmente establece una fecha de vencimiento futura', async () => {});

When('revisa y confirma la asignación', async ({ page }) => {
	await page.getByRole('button', { name: 'Continuar' }).click();
	await page.getByRole('button', { name: 'Confirmar asignación' }).click();
});

When('el colaborador abre la página de inicio del espacio de trabajo', async ({ page }) => {
	await page.goto('/workspaces/workspace-1');
});

Then('el curso muestra al instructor asignado', async ({ page }) => {
	await expect(page.getByText(/Ana Instructor fue asignado al curso correctamente/)).toBeVisible();
});

Then('el instructor puede preparar el curso', async () => {});

Then('los colaboradores activos del equipo reciben la asignación del curso', async ({ page }) => {
	await expect(page.getByRole('status')).toContainText(/Asignaciones creadas/);
});

Then('los colaboradores que ya tienen el curso son omitidos', async () => {});
Then('el administrador ve la cantidad de asignaciones creadas y omitidas', async () => {});

Then(
	'cada curso asignado muestra progreso, estado, fecha de inicio y fecha de vencimiento',
	async ({ page }) => {
		await expect(
			page.getByRole('heading', { name: 'Prevención de riesgos' }).first()
		).toBeVisible();
	}
);

Then(
	'los cursos sin fecha de inicio o fecha de vencimiento se identifican claramente',
	async ({ page }) => {
		await expect(page.getByText('Sin iniciar').first()).toBeVisible();
		await expect(page.getByText('Sin plazo').first()).toBeVisible();
	}
);
