import { readFile } from 'node:fs/promises';
import { expect, type Download, type Page } from '@playwright/test';
import { createBdd } from 'playwright-bdd';

const { Given, When, Then } = createBdd();

type CertificateRequest =
	{ kind: 'pdf'; certificateId: string } | { kind: 'zip'; certificateIds: string[] };

const downloads = new WeakMap<Page, Download>();

function certificateId(number: number) {
	return `00000000-0000-4000-8000-${String(number).padStart(12, '0')}`;
}

function courseTitle(number: number) {
	return `Curso ${String(number).padStart(2, '0')}`;
}

async function certificateRequests(page: Page): Promise<CertificateRequest[]> {
	const response = await page.request.get('http://127.0.0.1:4174/__certificates/downloads');
	expect(response.ok()).toBe(true);
	return ((await response.json()) as { requests: CertificateRequest[] }).requests;
}

Given('que un colaborador inicia sesión y entra a su espacio de trabajo', async ({ page }) => {
	await page.goto('/login');
	await page.getByRole('textbox', { name: 'Correo electrónico' }).fill('collaborator@example.com');
	await page.getByLabel('Contraseña').fill('TestPassword123!');
	await page.getByRole('button', { name: 'Iniciar sesión' }).click();
	await expect(page).toHaveURL(/\/workspaces$/);
	await page.getByRole('link', { name: /Espacio Principal/ }).click();
	await expect(page).toHaveURL(/\/workspaces\/workspace-1$/);
});

When('abre "Mis certificados" desde la navegación', async ({ page }) => {
	await page.getByRole('link', { name: 'Mis certificados' }).click();
	await expect(page).toHaveURL(/\/workspaces\/workspace-1\/certificates$/);
	await expect(page.getByRole('heading', { name: 'Mis certificados' })).toBeVisible();
});

Then('ve sus 22 certificados disponibles y los primeros 20 en la página', async ({ page }) => {
	await expect(page.getByText('22 certificados disponibles')).toBeVisible();
	await expect(page.locator('tbody tr')).toHaveCount(20);
	await expect(page.getByText('Página 1 de 2')).toBeVisible();
	await expect(page.getByRole('rowheader', { name: courseTitle(1) })).toBeVisible();
	await expect(page.getByRole('rowheader', { name: courseTitle(20) })).toBeVisible();
});

When('descarga el PDF del primer certificado', async ({ page }) => {
	const [download] = await Promise.all([
		page.waitForEvent('download'),
		page.getByRole('button', { name: `Descargar PDF de ${courseTitle(1)}` }).click()
	]);
	downloads.set(page, download);
});

Then('el navegador descarga el PDF con el nombre esperado', async ({ page }) => {
	const download = downloads.get(page);
	expect(download).toBeDefined();
	expect(download!.suggestedFilename()).toBe('curso-01.pdf');
	expect(await certificateRequests(page)).toEqual([
		{ kind: 'pdf', certificateId: certificateId(1) }
	]);
});

Then('el archivo descargado contiene datos de un PDF', async ({ page }) => {
	const download = downloads.get(page);
	expect(download).toBeDefined();
	const contents = await readFile(await download!.path());
	expect(contents.subarray(0, 5).toString()).toBe('%PDF-');
});

When('selecciona tres certificados', async ({ page }) => {
	for (const number of [1, 2, 3]) {
		const checkbox = page.getByRole('checkbox', {
			name: `Seleccionar certificado de ${courseTitle(number)}`
		});
		await checkbox.check();
		await expect(checkbox).toBeChecked();
	}
	await expect(page.getByRole('status')).toContainText('3 de 20 certificados seleccionados');
});

When('pulsa "Descargar seleccionados"', async ({ page }) => {
	const [download] = await Promise.all([
		page.waitForEvent('download'),
		page.getByRole('button', { name: 'Descargar seleccionados (3)' }).click()
	]);
	downloads.set(page, download);
});

Then('el navegador descarga "certificados.zip"', async ({ page }) => {
	const download = downloads.get(page);
	expect(download).toBeDefined();
	expect(download!.suggestedFilename()).toBe('certificados.zip');
	const contents = await readFile(await download!.path());
	expect(contents.subarray(0, 2).toString()).toBe('PK');
});

Then(
	'la solicitud de descarga contiene exactamente los tres certificados seleccionados',
	async ({ page }) => {
		await expect
			.poll(() => certificateRequests(page))
			.toEqual([{ kind: 'zip', certificateIds: [1, 2, 3].map(certificateId) }]);
	}
);

When('selecciona los veinte certificados de la primera página', async ({ page }) => {
	await page.getByRole('checkbox', { name: 'Seleccionar certificados de esta página' }).check();
	await expect(page.getByRole('status')).toContainText('20 de 20 certificados seleccionados');
	await expect(page.locator('tbody input[type="checkbox"]:checked')).toHaveCount(20);
});

When('pasa a la segunda página', async ({ page }) => {
	await page
		.getByRole('navigation', { name: 'Páginas de certificados' })
		.getByRole('link', { name: 'Siguiente' })
		.click();
	await expect(page).toHaveURL(/\/certificates\?page=2$/);
	await expect(page.getByText('Página 2 de 2')).toBeVisible();
	await expect(page.locator('tbody tr')).toHaveCount(2);
});

When('intenta seleccionar los certificados veintiuno y veintidós', async ({ page }) => {
	for (const number of [21, 22]) {
		await page
			.getByRole('checkbox', {
				name: `Seleccionar certificado de ${courseTitle(number)}`
			})
			.click();
	}
});

Then('ve el aviso de límite de veinte certificados', async ({ page }) => {
	await expect(page.getByRole('alert')).toHaveText(
		'Puedes descargar hasta 20 certificados a la vez. Desmarca alguno para seleccionar otro.'
	);
});

Then('los dos certificados adicionales permanecen sin seleccionar', async ({ page }) => {
	for (const number of [21, 22]) {
		await expect(
			page.getByRole('checkbox', {
				name: `Seleccionar certificado de ${courseTitle(number)}`
			})
		).not.toBeChecked();
	}
});

Then('el contador sigue indicando veinte seleccionados', async ({ page }) => {
	await expect(page.getByRole('status')).toHaveText('20 de 20 certificados seleccionados');
});

Then('no se solicita una descarga al servidor', async ({ page }) => {
	expect(await certificateRequests(page)).toEqual([]);
});
