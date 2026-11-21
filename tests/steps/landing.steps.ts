import {
  Given, Then,
  expectTextVisible, navigateToPage, expectElementVisible
} from "./common";

/**
 * Navigation Steps
 */
Given('que un visitante abre la página principal de Trace', async ({ page }) => {
	await navigateToPage(page, '/');
});

Given('que un usuario registrado abre la página de inicio de sesión', async ({ page }) => {
	await navigateToPage(page, '/login');
});

Given('que un visitante abre la página de registro', async ({ page }) => {
	await navigateToPage(page, '/register');
});

Given('un visitante abre la página de registro', async ({ page }) => {
	await navigateToPage(page, '/register');
});

Given('que un usuario autenticado está en Trace', async ({ page, context }) => {
	await context.addCookies([
		{
			name: 'session',
			value: 'mock-session-token',
			domain: 'localhost',
			path: '/',
			httpOnly: true,
			secure: false,
			sameSite: 'Lax'
		}
	]);
	await navigateToPage(page, '/workspaces');
});

Given('que un RUT o correo electrónico ya está registrado', async ({ page }) => {
	await page.route('**/api/auth/signup', (route) => {
		const request = route.request();
		const postData = request.postDataJSON();

		if (postData.email === 'existing@example.com' || postData.rut === '12345678-9') {
			route.fulfill({
				status: 409,
				contentType: 'application/json',
				body: JSON.stringify({ error: 'User already exists' })
			});
		} else {
			route.continue();
		}
	});
});

/**
 * Landing Page Steps
 */
Then('el visitante ve la introducción de Trace', async ({ page }) => {
	await expectTextVisible(page, /Capacitación y seguimiento para tus equipos/i);
	await expectTextVisible(page, /Organiza cursos y revisa el avance de tus equipos/i);
});

Then(
	'el visitante ve la información sobre capacitación, seguimiento de fechas límite e historial de auditoría',
	async ({ page }) => {
		await expectElementVisible(page, 'heading', 'Capacitaciones', { exact: true });
		await expectTextVisible(
			page,
			/Organiza tus cursos y asigna a cada equipo las capacitaciones que necesita/i
		);

		await expectElementVisible(page, 'heading', 'Seguimiento de plazos', { exact: true });
		await expectTextVisible(
			page,
			/Revisa el avance de tus equipos y consulta las fechas de vencimiento/i
		);

		await expectTextVisible(page, /Registros para auditoría/i);
		await expectTextVisible(
			page,
			/Conserva un historial de las capacitaciones para respaldar tus auditorías/i
		);
	}
);

Then('el visitante puede elegir iniciar sesión o crear una cuenta', async ({ page }) => {
	await expectElementVisible(page, 'link', /Iniciar sesión/i);
	await expectElementVisible(page, 'link', /Crear cuenta/i);
});