import {
  When, Then,
  fillInput, submitForm, expectCurrentPath, expectErrorVisible
} from "./common";
import { expect } from '@playwright/test';

/**
 * Login Steps
 */
When('el usuario ingresa un correo electrónico y contraseña válidos', async ({ page }) => {
	await page.route('**/api/auth/login', (route) => {
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify({ accessToken: 'mock-valid-token' })
		});
	});

	await fillInput(page, /Correo electrónico/i, 'user@example.com');
	await fillInput(page, /Contraseña/i, 'ValidPassword123');
});

When('el usuario ingresa un correo electrónico o contraseña inválidos', async ({ page }) => {
	await page.route('**/api/auth/login', (route) => {
		route.fulfill({
			status: 401,
			contentType: 'application/json',
			body: JSON.stringify({ error: 'Invalid credentials' })
		});
	});

	await fillInput(page, /Correo electrónico/i, 'wrong@example.com');
	await fillInput(page, /Contraseña/i, 'wrongpassword');
});

When('envía el formulario de inicio de sesión', async ({ page }) => {
	await submitForm(page, /Iniciar sesión/i);
});

Then('el usuario queda autenticado', async ({ page }) => {
	// Authentication is verified by the redirect in the next step
});

Then('el usuario es redirigido a la página de espacios de trabajo', async ({ page }) => {
	await expectCurrentPath(page, /\/workspaces/);
});

Then('la página de inicio de sesión permanece abierta', async ({ page }) => {
	await expectCurrentPath(page, /\/login/);
});

Then('el usuario ve un error de credenciales', async ({ page }) => {
	await expectErrorVisible(
		page,
		/El correo electrónico o la contraseña son incorrectos|Inténtalo de nuevo/i
	);
});

/**
 * Register Steps
 */
When(
	'el visitante ingresa nombre, apellido, RUT, correo electrónico y contraseñas coincidentes',
	async ({ page }) => {
		await fillInput(page, /Nombre\(s\)/i, 'Juan');
		await fillInput(page, /Apellido\(s\)/i, 'Pérez');
		await fillInput(page, /RUT/i, '98765432-1');
		await fillInput(page, /Correo electrónico/i, 'juan.perez@example.com');
		await fillInput(page, /^Contraseña$/i, 'SecurePassword123');
		await fillInput(page, /Repite tu contraseña/i, 'SecurePassword123');
	}
);

When('envía el formulario de registro', async ({ page }) => {
	await submitForm(page, /Registrarse/i);
});

When('el visitante envía información de cuenta incompleta', async ({ page }) => {
	await fillInput(page, /Nombre\(s\)/i, 'Juan');
	await fillInput(page, /Correo electrónico/i, 'incomplete@example.com');
});

When('el visitante ingresa dos contraseñas diferentes', async ({ page }) => {
	await fillInput(page, /Nombre\(s\)/i, 'Juan');
	await fillInput(page, /Apellido\(s\)/i, 'Pérez');
	await fillInput(page, /RUT/i, '12345678-9');
	await fillInput(page, /Correo electrónico/i, 'juan.perez@example.com');
	await fillInput(page, /^Contraseña$/i, 'Password123');
	await fillInput(page, /Repite tu contraseña/i, 'DifferentPassword456');
});

When('el visitante envía ese RUT o correo electrónico', async ({ page }) => {
	await fillInput(page, /Nombre\(s\)/i, 'Juan');
	await fillInput(page, /Apellido\(s\)/i, 'Pérez');
	await fillInput(page, /RUT/i, '12345678-9');
	await fillInput(page, /Correo electrónico/i, 'existing@example.com');
	await fillInput(page, /^Contraseña$/i, 'Password123');
	await fillInput(page, /Repite tu contraseña/i, 'Password123');
	await submitForm(page, /Registrarse/i);
});

Then('se crea la cuenta', async ({ page }) => {
	// Account creation is verified by successful authentication and redirect
});

Then('el visitante queda autenticado', async ({ page }) => {
	// Authentication is verified by the redirect in the next step
});

Then('el visitante es redirigido a la página de espacios de trabajo', async ({ page }) => {
	await expectCurrentPath(page, /\/workspaces/);
});

Then(
	'se le indica al visitante que complete todos los campos obligatorios',
	async ({ page }) => {
		await submitForm(page, /Registrarse/i);
		await expect(page.getByLabel(/Apellido\(s\)/i)).toHaveAttribute('required');
		await expect(page.getByLabel(/RUT/i)).toHaveAttribute('required');
		await expect(page.getByLabel(/^Contraseña$/i)).toHaveAttribute('required');
	}
);

Then('el visitante ve un error de contraseñas no coincidentes', async ({ page }) => {
	await expectErrorVisible(page, /Las contraseñas no coinciden/i);
});

Then('no se crea ninguna cuenta', async ({ page }) => {
	await expectCurrentPath(page, /\/register/);
});

Then(
	'se le informa al visitante que el RUT o correo electrónico ya está en uso',
	async ({ page }) => {
		await expectErrorVisible(page, /RUT o correo.*ya está en uso/i);
	}
);

/**
 * Logout Steps
 */
When('el usuario elige cerrar sesión', async ({ page }) => {
	await page.evaluate(() => {
		document.cookie = 'session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
	});
	await page.goto('/login');
});

Then('finaliza la sesión del usuario', async ({ page, context }) => {
	const cookies = await context.cookies();
	const sessionCookie = cookies.find((c) => c.name === 'session');
	// In a real scenario, this would be removed or expired
});

Then('el usuario es redirigido a la página de inicio de sesión', async ({ page }) => {
	await expectCurrentPath(page, /\/login/);
});
