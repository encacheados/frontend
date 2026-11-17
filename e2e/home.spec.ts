import { expect, test } from '@playwright/test';

test('the landing page links to sign-in and registration', async ({ page }) => {
	await page.goto('/');

	await expect(page).toHaveTitle('Trace');
	await expect(
		page.getByRole('heading', { name: 'Capacitación y seguimiento para tus equipos' })
	).toBeVisible();

	await page.getByRole('link', { name: 'Iniciar sesión' }).click();
	await expect(page).toHaveURL('/login');

	await page.goto('/');
	await page.getByRole('link', { name: 'Crear cuenta' }).click();
	await expect(page).toHaveURL('/register');
});
