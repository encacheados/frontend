import '../../app.css';
import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import DesignSystem from './+page.svelte';

describe('Formulario de demostración', () => {
	it('rechaza un nombre corto y permite corregirlo para completar la prueba', async () => {
		await page.viewport(1280, 900);
		const screen = await render(DesignSystem);
		const form = page.elementLocator(document.getElementById('demo-course-form')!);
		const name = form.getByRole('textbox', { name: 'Nombre del curso', exact: true });
		const submit = screen.getByRole('button', { name: 'Probar formulario' });
		await name.fill('ab');
		await submit.click();
		await expect
			.element(screen.getByText('Escribe al menos 3 caracteres.', { exact: true }))
			.toBeVisible();
		await expect.element(name).toHaveAttribute('aria-invalid', 'true');
		await expect
			.element(name)
			.toHaveAttribute('aria-describedby', 'demo-form-course-help demo-form-course-error');

		await name.fill('  Protección de datos  ');
		await expect.element(name).not.toHaveAttribute('aria-invalid', 'true');
		await submit.click();
		await expect
			.element(
				screen.getByText(
					'Formulario probado con el curso «Protección de datos». No se enviaron datos.'
				)
			)
			.toBeVisible();
		await expect.element(name).toHaveAttribute('aria-describedby', 'demo-form-course-help');
	});

	it('no acepta espacios como un nombre válido y limpia el resultado al editar', async () => {
		await page.viewport(1280, 900);
		const screen = await render(DesignSystem);
		const form = page.elementLocator(document.getElementById('demo-course-form')!);
		const name = form.getByRole('textbox', { name: 'Nombre del curso', exact: true });
		const submit = screen.getByRole('button', { name: 'Probar formulario' });
		await name.fill('   ');
		await submit.click();
		await expect.element(name).toHaveAttribute('aria-invalid', 'true');
		await name.fill('Ética');
		await submit.click();
		const message = screen.getByText(
			'Formulario probado con el curso «Ética». No se enviaron datos.'
		);
		await expect.element(message).toBeVisible();
		await name.fill('Otro curso');
		await expect.element(message).not.toBeInTheDocument();
	});
});
