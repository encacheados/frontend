import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { authenticate } from './common';

const { Given, When, Then } = createBdd();

let lifecycleCourseId = 'course-4';

Given('que un administrador crea un curso nuevo', async ({ page }) => {
	await authenticate(page, 'admin');
	await page.goto('/workspaces/workspace-1/courses');
	await page.getByRole('button', { name: 'Crear curso', exact: true }).last().click();
	await page.getByLabel('Título del curso').fill('Ciclo integral');
	await page.getByLabel('Puntaje de aprobación (%)').fill('80');
	await page.getByRole('button', { name: 'Crear curso', exact: true }).last().click();
	await expect(page.getByRole('rowheader', { name: 'Ciclo integral' })).toBeVisible();

	const response = await fetch('http://127.0.0.1:4174/api/courses');
	const data = await response.json();
	lifecycleCourseId =
		data.courses.find((course: { title: string }) => course.title === 'Ciclo integral')?.id ??
		lifecycleCourseId;
});

When('el administrador asigna un instructor al curso', async ({ page }) => {
	await page.goto('/workspaces/workspace-1/courses/assign');
	await page.locator('#instructor-course').selectOption(lifecycleCourseId);
	await page.locator('#course-instructor').selectOption('member-instructor');
	await page.getByRole('button', { name: 'Continuar' }).click();
	await page.getByRole('button', { name: 'Confirmar asignación' }).click();
});

When('el instructor prepara los detalles, materiales y evaluación', async ({ page }) => {
	await authenticate(page, 'instructor');
	await page.goto(`/workspaces/workspace-1/courses/${lifecycleCourseId}`);
	await page.getByRole('button', { name: '2. Información y evaluación', exact: true }).click();
	await page.locator('#course-name').fill('Ciclo integral');
	await page.getByLabel('Descripción').fill('Curso completo de integración.');
	await page.getByRole('button', { name: 'Guardar' }).first().click();

	await page.getByLabel('Intentos máximos').fill('3');
	await page.getByLabel('Puntaje mínimo de aprobación (%)').fill('80');
	await page.getByRole('button', { name: 'Guardar' }).nth(1).click();

	await page.getByRole('button', { name: '3. Módulos', exact: true }).click();
	await page.getByLabel('Nombre', { exact: true }).last().fill('Módulo integral');
	await page.getByLabel('Archivo', { exact: true }).setInputFiles({
		name: 'ciclo.pdf',
		mimeType: 'application/pdf',
		buffer: Buffer.from('%PDF-1.4 lifecycle')
	});
	await page.getByRole('button', { name: 'Agregar módulo' }).click();

	await page.getByRole('button', { name: '4. Preguntas', exact: true }).click();
	await page.locator('#question-prompt').fill('¿Completaste el curso integral?');
	await page.getByLabel('Opción 1 (obligatoria)').fill('Sí');
	await page.getByLabel('Opción 2 (obligatoria)').fill('No');
	await page.getByRole('button', { name: 'Marcar opción 1 como correcta' }).click();
	await page.getByRole('button', { name: 'Agregar pregunta' }).click();
});

When('el instructor publica el curso', async ({ page }) => {
	await page.getByRole('button', { name: '1. Estado', exact: true }).click();
	await expect(page.getByRole('button', { name: 'Listo para asignar' })).toBeEnabled();
	await page.getByRole('button', { name: 'Listo para asignar' }).click();
});

When(
	'el administrador asigna el curso publicado a un equipo con fecha límite',
	async ({ page }) => {
		await authenticate(page, 'admin');
		await page.goto('/workspaces/workspace-1/courses/assign');
		await page.getByRole('tab', { name: 'Equipo de colaboradores' }).click();
		await page.getByLabel('Curso publicado').selectOption(lifecycleCourseId);
		await page.getByLabel('Equipo', { exact: true }).selectOption('team-1');
		await page.getByLabel(/Definir un plazo/).check();
		await page.getByLabel('Fecha y hora límite').fill('2026-12-31T12:00');
		await page.getByRole('button', { name: 'Continuar' }).click();
		await page.getByRole('button', { name: 'Confirmar asignación' }).click();
	}
);

Then(
	'el colaborador del equipo ve el curso asignado con progreso y vencimiento',
	async ({ page }) => {
		await authenticate(page, 'collaborator');
		await page.goto('/workspaces/workspace-1');
		await expect(page.getByRole('heading', { name: 'Ciclo integral' }).first()).toBeVisible();
		await expect(page.getByText(/31 dic 2026|31 dec 2026/).first()).toBeVisible();
	}
);
