import { createBdd } from 'playwright-bdd';
import { expect, Page } from '@playwright/test';

export const { Given, When, Then, Before } = createBdd();

Before(async () => {
	await fetch('http://127.0.0.1:4174/reset', { method: 'POST' });
});

export async function navigateToPage(page: Page, path: string) {
	await page.goto(path);
	await page.waitForLoadState('networkidle');
}

export async function fillInput(page: Page, label: string | RegExp, value: string) {
	await page.getByLabel(label).fill(value);
}

export async function submitForm(page: Page, buttonText: string | RegExp) {
	await page.getByRole('button', { name: buttonText }).click();
}

export async function expectTextVisible(page: Page, text: string | RegExp) {
	await expect(page.getByText(text)).toBeVisible();
}

export async function expectElementVisible(
	page: Page,
	role: string,
	name: string | RegExp,
	options?: { exact?: boolean }
) {
	await expect(page.getByRole(role, { name, ...options })).toBeVisible();
}

export async function expectCurrentPath(page: Page, path: string | RegExp) {
	await expect(page).toHaveURL(path);
}

export async function expectErrorVisible(page: Page, errorText: string | RegExp) {
	await expect(page.getByRole('alert')).toBeVisible();
	await expect(page.getByRole('alert')).toContainText(errorText);
}

export async function authenticate(
	page: Page,
	role: 'admin' | 'instructor' | 'collaborator' | 'auditor'
) {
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
