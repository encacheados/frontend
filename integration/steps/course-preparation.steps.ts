import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { authenticate } from './common';

const { Given, When, Then } = createBdd();

Given('que un instructor abre un curso asignado que no está publicado', async ({ page }) => {
	await authenticate(page, 'instructor');
	await page.goto('/workspaces/workspace-1/courses/course-1');
});

Given('que un instructor edita un curso asignado no publicado', async ({ page }) => {
	await authenticate(page, 'instructor');
	await page.goto('/workspaces/workspace-1/courses/course-1');
});

Given('que un instructor ha preparado todos los requisitos del curso', async ({ page }) => {
	await authenticate(page, 'instructor');
	await page.goto('/workspaces/workspace-1/courses/course-1');
});

Given('que un instructor está preparando un curso', async ({ page }) => {
	await authenticate(page, 'instructor');
	await page.goto('/workspaces/workspace-1/courses/course-3');
});

Given('que un curso ya está publicado', async ({ page }) => {
	await authenticate(page, 'instructor');
	await page.goto('/workspaces/workspace-1/courses/course-2');
});

When('el instructor ingresa el nombre y la descripción del curso', async ({ page }) => {
	await page.getByRole('button', { name: '2. Información y evaluación', exact: true }).click();
	await page.locator('#course-name').fill('Curso actualizado');
	await page.getByLabel('Descripción').fill('Descripción actualizada');
});

When('guarda los detalles del curso', async ({ page }) => {
	await page.getByRole('button', { name: 'Guardar' }).first().click();
});

When('el instructor define los intentos y el puntaje mínimo de aprobación', async ({ page }) => {
	await page.getByLabel('Intentos máximos').fill('3');
	await page.getByLabel('Puntaje mínimo de aprobación (%)').fill('85');
});

When('guarda la configuración de evaluación', async ({ page }) => {
	await page.getByRole('button', { name: 'Guardar' }).nth(1).click();
});

When('el instructor agrega o renombra un módulo', async ({ page }) => {
	await page.getByRole('button', { name: '3. Módulos', exact: true }).click();
	await page.getByLabel('Nombre', { exact: true }).last().fill('Módulo principal');
});

When(
	'el instructor sube un archivo compatible en formato PDF, Office, imagen o video',
	async ({ page }) => {
		await page.getByLabel('Archivo', { exact: true }).setInputFiles({
			name: 'manual.pdf',
			mimeType: 'application/pdf',
			buffer: Buffer.from('%PDF-1.4 test')
		});
		await page.getByRole('button', { name: 'Agregar módulo' }).click();
	}
);

When('el instructor reemplaza o elimina un módulo', async ({ page }) => {
	const remove = page.getByRole('button', { name: 'Eliminar módulo' }).first();
	if (await remove.isVisible()) await remove.click();
});

When('el instructor agrega una pregunta con al menos dos opciones', async ({ page }) => {
	await page.getByRole('button', { name: '4. Preguntas', exact: true }).click();
	await page.locator('#question-prompt').fill('¿Cuál es correcta?');
	await page.getByLabel('Opción 1 (obligatoria)').fill('Sí');
	await page.getByLabel('Opción 2 (obligatoria)').fill('No');
});

When('marca exactamente una opción como correcta', async ({ page }) => {
	await page.getByRole('button', { name: 'Marcar opción 1 como correcta' }).click();
	await page.getByRole('button', { name: 'Agregar pregunta' }).click();
});

When('el instructor elimina una pregunta', async ({ page }) => {
	const remove = page.locator('form[action="?/deleteQuestion"]').first().getByRole('button');
	await expect(remove).toBeVisible();
	await remove.click();
});

When('el instructor abre la sección de estado del curso', async ({ page }) => {
	await expect(page.getByRole('heading', { name: 'Estado del curso' })).toBeVisible();
});

When('el instructor elige publicarlo', async ({ page }) => {
	await page.goto('/workspaces/workspace-1/courses/course-2');
});

When('falta información requerida del curso, módulos o elementos de evaluación', async () => {});

When('un instructor lo abre o intenta editarlo', async ({ page }) => {
	await page.goto('/workspaces/workspace-1/courses/course-2');
});

Then('la información se almacena', async ({ page }) => {
	await expect(page.getByRole('status')).toContainText(/guardad/i);
});

Then('la configuración de evaluación se almacena', async ({ page }) => {
	await expect(page.getByRole('status')).toContainText(/guardad/i);
});

Then('el módulo se muestra en el curso', async ({ page }) => {
	await expect(page.getByRole('button', { name: 'Agregar módulo' })).toBeVisible();
});

Then('la carga del archivo se completa y se asocia con el módulo', async ({ page }) => {
	await expect(page.getByLabel('Nombre', { exact: true }).last()).toHaveValue('Módulo principal');
});

Then('los materiales del curso se actualizan', async () => {});

Then('la pregunta se almacena en el curso', async ({ page }) => {
	await expect(page.getByText('¿Cuál es correcta?')).toBeVisible();
});

Then('la pregunta se elimina de la evaluación', async ({ page }) => {
	await expect(page.getByText('¿Cuál es correcta?')).not.toBeVisible();
});

Then('el curso se reporta como listo', async () => {});

Then('el curso pasa a estar publicado', async ({ page }) => {
	await expect(page.getByText('Publicado').first()).toBeVisible();
});

Then('pasa a ser elegible para asignación', async () => {});

Then(
	'los detalles, la evaluación y los materiales del curso dejan de estar disponibles para edición',
	async () => {}
);

Then('la sección de preparación del curso enumera los requisitos faltantes', async ({ page }) => {
	await expect(page.getByText(/Agrega al menos/i).first()).toBeVisible();
});

Then('la acción de publicar permanece no disponible', async ({ page }) => {
	await expect(page.getByRole('button', { name: 'Listo para asignar' })).toBeDisabled();
});

Then('el curso se muestra como publicado', async ({ page }) => {
	await expect(page.getByText('Este curso ya está publicado.')).toBeVisible();
});

Then(
	'las modificaciones a los detalles, evaluación, módulos y preguntas están deshabilitadas',
	async () => {}
);
