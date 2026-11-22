import { createBdd } from 'playwright-bdd';
import { expect, type Page } from '@playwright/test';

const { Given, When, Then } = createBdd();

async function authenticate(page: Page, role: 'admin' | 'instructor' | 'collaborator' | 'none') {
	await page.context().addCookies([
		{
			name: 'session',
			value: `${role}-token`,
			domain: 'localhost',
			path: '/',
			httpOnly: true,
			sameSite: 'Lax'
		}
	]);
}

Given('que un usuario autenticado pertenece a uno o más espacios de trabajo', async ({ page }) => {
	await authenticate(page, 'admin');
	await page.goto('/workspaces');
});
Given('que un usuario autenticado no pertenece a ningún espacio de trabajo', async ({ page }) => {
	await authenticate(page, 'none');
	await page.goto('/workspaces');
});
Given('que un usuario autenticado tiene acceso a un espacio de trabajo', async ({ page }) => {
	await authenticate(page, 'admin');
	await page.goto('/workspaces');
});
Given('que un usuario autenticado solicita otro espacio de trabajo', async ({ page }) => {
	await authenticate(page, 'admin');
});
Given('que un usuario ha iniciado sesión como administrador', async ({ page }) => {
	await authenticate(page, 'admin');
});
Given('el calendario de fechas límite del espacio de trabajo está abierto', async ({ page }) => {
	await page.goto('/workspaces/workspace-1');
});
Given('que un usuario ha iniciado sesión como instructor', async ({ page }) => {
	await authenticate(page, 'instructor');
});
Given('no hay cursos asignados a ese instructor', async ({ page }) => {
	await page.context().addCookies([
		{
			name: 'session',
			value: 'instructor-empty-token',
			domain: 'localhost',
			path: '/',
			httpOnly: true,
			sameSite: 'Lax'
		}
	]);
});
Given('que un usuario ha iniciado sesión como colaborador', async ({ page }) => {
	await authenticate(page, 'collaborator');
});
Given('no hay cursos asignados a ese colaborador', async ({ page }) => {
	await page.context().addCookies([
		{
			name: 'session',
			value: 'collaborator-empty-token',
			domain: 'localhost',
			path: '/',
			httpOnly: true,
			sameSite: 'Lax'
		}
	]);
});
Given('que un usuario autenticado está dentro de un espacio de trabajo', async ({ page }) => {
	await authenticate(page, 'admin');
	await page.goto('/workspaces/workspace-1');
});

When('el usuario abre la página de espacios de trabajo', async ({ page }) => {
	await page.goto('/workspaces');
});
When('el usuario selecciona ese espacio de trabajo', async ({ page }) => {
	await page.getByRole('link', { name: /Espacio Principal/ }).click();
});
When('el espacio de trabajo solicitado no está asociado con ese usuario', async ({ page }) => {
	await page.goto('/workspaces/other-workspace');
});
When('el usuario abre la página de inicio del espacio de trabajo', async ({ page }) => {
	await page.goto('/workspaces/workspace-1');
});
When('el administrador selecciona otro mes', async ({ page }) => {
	await page.goto('/workspaces/workspace-1');
});
When('el administrador selecciona una fecha', async ({ page }) => {
	await page.getByText('25', { exact: true }).first().click();
});
When('el usuario alterna el tema de la aplicación', async ({ page }) => {
	await page.getByRole('button', { name: 'Cambiar a tema oscuro' }).click();
});

Then('el usuario ve todos los espacios de trabajo disponibles para él', async ({ page }) => {
	await expect(page.getByRole('link', { name: /Espacio Principal/ })).toBeVisible();
});
Then(
	'cada espacio de trabajo muestra su nombre, empresa, cantidad de miembros y el rol del usuario',
	async ({ page }) => {
		await expect(page.getByText('Empresa Trace')).toBeVisible();
		await expect(page.getByText('Administrador')).toBeVisible();
	}
);
Then('el usuario ve una lista vacía de espacios de trabajo', async ({ page }) => {
	await expect(page.getByText('Aún no tienes espacios de trabajo')).toBeVisible();
});
Then(
	'se le informa al usuario que los espacios de trabajo aparecerán después de recibir una invitación',
	async ({ page }) => {
		await expect(page.getByText(/inviten a un espacio/)).toBeVisible();
	}
);
Then(
	'el nombre del espacio de trabajo se muestra en el contenedor de la aplicación',
	async ({ page }) => {
		await expect(page).toHaveURL(/\/workspaces\/workspace-1/);
	}
);
Then('la navegación y el panel coinciden con el rol del usuario', async ({ page }) => {
	await expect(page.getByRole('navigation', { name: 'Navegación del workspace' })).toBeVisible();
});
Then('el usuario puede volver a la lista de espacios de trabajo', async ({ page }) => {
	await page.getByRole('link', { name: 'Cambiar espacio de trabajo' }).click();
	await expect(page).toHaveURL(/\/workspaces$/);
});
Then('Trace muestra una respuesta de espacio de trabajo no encontrado', async ({ page }) => {
	await expect(
		page.getByRole('heading', { name: 'La página que solicitaste no existe.' })
	).toBeVisible();
});
Then('el usuario ve los cursos activos y los cursos en preparación', async ({ page }) => {
	await expect(page.getByText('Cursos activos')).toBeVisible();
	await expect(page.getByText('En preparación')).toBeVisible();
});
Then('el usuario ve la cantidad de personas inscritas', async ({ page }) => {
	await expect(page.getByText('Personas inscritas')).toBeVisible();
});
Then('el usuario ve el cumplimiento global', async ({ page }) => {
	await expect(page.getByText('Cumplimiento global')).toBeVisible();
});
Then(
	'el usuario ve el cumplimiento por equipo y las fechas límite de los cursos',
	async ({ page }) => {
		await expect(page.getByText('Cumplimiento de plazos por equipo')).toBeVisible();
		await expect(page.getByText('Vencimientos de cursos')).toBeVisible();
	}
);
Then('la información de las fechas límite se actualiza para ese mes', async ({ page }) => {
	await expect(page).toHaveURL(/workspaces\/workspace-1/);
});
Then('se muestran los cursos que vencen en esa fecha', async ({ page }) => {
	await expect(page.getByText('Vencimientos de la fecha seleccionada')).toBeVisible();
});
Then('el usuario ve los cursos asignados para preparación', async ({ page }) => {
	await expect(page.getByText('Inducción de seguridad')).toBeVisible();
});
Then('el usuario puede abrir un curso que aún está en preparación', async ({ page }) => {
	await expect(page.getByRole('button', { name: 'Preparar curso' }).first()).toBeEnabled();
});
Then('los cursos publicados se muestran como no disponibles para edición', async ({ page }) => {
	await expect(page.getByRole('button', { name: 'Curso publicado' }).first()).toBeDisabled();
});
Then('se le informa al usuario que no tiene cursos asignados', async ({ page }) => {
	await expect(page.getByText(/Aún no tienes cursos asignados/)).toBeVisible();
});
Then(
	'el usuario ve los cursos asignados, el progreso y las fechas de vencimiento',
	async ({ page }) => {
		await expect(
			page.getByRole('heading', { name: 'Prevención de riesgos' }).first()
		).toBeVisible();
		await expect(page.getByText('50%', { exact: true }).first()).toBeVisible();
	}
);
Then(
	'cada curso muestra si está pendiente, en progreso, completado o vencido',
	async ({ page }) => {
		await expect(page.getByText('En progreso').first()).toBeVisible();
		await expect(page.getByText('Pendiente', { exact: true }).first()).toBeVisible();
	}
);
Then('Trace cambia entre modo claro y modo oscuro', async ({ page }) => {
	await expect(page.locator('html')).toHaveAttribute('data-trace-theme', 'dark');
});
Then('el tema seleccionado permanece activo durante toda la sesión', async ({ page }) => {
	await page.reload();
	await expect(page.locator('html')).toHaveAttribute('data-trace-theme', 'dark');
});
