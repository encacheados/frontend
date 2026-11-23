import { expect, test } from '@playwright/test';

const apiOrigin = 'http://127.0.0.1:4174';

async function useSession(page: import('@playwright/test').Page, token: string) {
	await page.context().clearCookies();
	await page.context().addCookies([
		{
			name: 'session',
			value: token,
			url: 'http://localhost:4173',
			httpOnly: true,
			sameSite: 'Lax'
		}
	]);
}

function localDateTime(daysFromNow: number) {
	const date = new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);
	const pad = (value: number) => String(value).padStart(2, '0');
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatExpectedDeadline(value: string) {
	return new Intl.DateTimeFormat('es-CL', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		timeZone: 'America/Santiago'
	}).format(new Date(value));
}

test.beforeEach(async () => {
	const response = await fetch(`${apiOrigin}/__reset`, { method: 'POST' });
	expect(response.ok).toBeTruthy();
});

test('admin assigns a published course to a team, preserving existing progress and setting a deadline', async ({
	page
}) => {
	await useSession(page, 'admin-token');
	await page.goto('/workspaces/workspace-1/courses/assign');
	await page.getByRole('tab', { name: 'Equipo de colaboradores' }).click();

	await page.getByLabel('Curso publicado').selectOption('course-safety');
	await page.getByLabel('Equipo', { exact: true }).selectOption('team-1');
	await expect(page.locator('#assignment-team option:checked')).toHaveText(
		/Operaciones\s*\(1 pendientes\)/
	);
	await page.getByLabel('Definir un plazo para completar el curso').check();
	const deadline = localDateTime(3);
	const expectedDeadline = formatExpectedDeadline(deadline);
	await page.getByLabel('Fecha y hora límite').fill(deadline);
	await page.getByRole('button', { name: 'Continuar' }).click();

	await expect(page.getByRole('heading', { name: 'Confirma la asignación' })).toBeVisible();
	await expect(page.getByText('Seguridad en el trabajo')).toBeVisible();
	await expect(page.getByText('Operaciones')).toBeVisible();
	await expect(page.locator('dl dd').nth(2)).toContainText('1 colaborador sin este curso');
	await expect(
		page.getByText(/Quienes ya tengan el curso conservarán su progreso y serán omitidos/)
	).toBeVisible();
	await page.getByRole('button', { name: 'Confirmar asignación' }).click();
	await expect(page.getByRole('status')).toContainText('Asignaciones creadas: 1');
	await expect(page.getByRole('status')).toContainText('Personas que ya tenían el curso: 1');

	// Confirm the mutation reached the learner-facing experience, with the new deadline.
	await useSession(page, 'collaborator-new-token');
	await page.goto('/workspaces/workspace-1');
	await expect(page.getByRole('heading', { name: 'Seguridad en el trabajo' })).toBeVisible();
	await expect(
		page.getByRole('progressbar', { name: 'Avance de Seguridad en el trabajo' })
	).toHaveAttribute('value', '0');
	await expect(page.getByText('Sin iniciar')).toBeVisible();
	await expect(page.getByText(expectedDeadline)).toBeVisible();

	await useSession(page, 'collaborator-token');
	await page.goto('/workspaces/workspace-1');
	await expect(page.getByRole('heading', { name: 'Seguridad en el trabajo' })).toBeVisible();
	await expect(
		page.getByRole('progressbar', { name: 'Avance de Seguridad en el trabajo' })
	).toHaveAttribute('value', '50');
	await expect(page.getByText('En progreso')).toBeVisible();
});

test('collaborator completes course modules, recovers from a failed attempt, and passes the final evaluation', async ({
	page
}) => {
	await useSession(page, 'collaborator-token');
	await page.goto('/workspaces/workspace-1/courses/course-safety');

	await expect(page.getByRole('heading', { name: 'Seguridad en el trabajo' })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Identificar riesgos' })).toBeVisible();
	await page.getByRole('button', { name: 'Marcar como completado' }).click();
	await expect(page.getByRole('button', { name: 'Módulo completado' })).toBeVisible();
	await page.getByRole('button', { name: 'Siguiente' }).click();

	await expect(page.getByRole('heading', { name: 'Prevenir accidentes' })).toBeVisible();
	await page.getByRole('button', { name: 'Marcar como completado' }).click();
	await expect(page.getByRole('button', { name: 'Módulo completado' })).toBeVisible();
	await page.getByRole('button', { name: 'Ir a evaluación' }).click();

	await expect(page.getByRole('heading', { name: 'Información de la evaluación' })).toBeVisible();
	await page.getByLabel('Dejar cables en zonas de paso').check();
	await page.getByRole('button', { name: 'Enviar evaluación' }).click();
	await expect(page.getByRole('dialog')).toContainText('No alcanzaste el puntaje mínimo.');
	await page.getByRole('dialog').getByRole('button', { name: 'Continuar' }).click();
	await expect(page.getByText('Intentos disponibles').locator('..')).toContainText('2');

	await page.getByLabel('Mantener las vías despejadas').check();
	await page.getByRole('button', { name: 'Enviar evaluación' }).click();
	await expect(page.getByRole('dialog')).toContainText('Aprobaste la evaluación.');
	await expect(page.getByRole('dialog')).toContainText('100%');
});
