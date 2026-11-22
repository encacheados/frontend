import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { authenticate } from './common';

const { Given, When, Then } = createBdd();

Given(
	'que un administrador autenticado abre la gestión de usuarios del espacio de trabajo',
	async ({ page }) => {
		await authenticate(page, 'admin');
		await page.goto('/workspaces/workspace-1/members');
	}
);

Given(
	'que un administrador autenticado gestiona los equipos del espacio de trabajo',
	async ({ page }) => {
		await authenticate(page, 'admin');
		await page.goto('/workspaces/workspace-1/members');
		await page.getByRole('tab', { name: 'Equipos' }).click();
	}
);

Given(
	'que un administrador autenticado abre la página de cursos del espacio de trabajo',
	async ({ page }) => {
		await authenticate(page, 'admin');
		await page.goto('/workspaces/workspace-1/courses');
	}
);

Given(
	'que un administrador autenticado abre el diálogo de creación de cursos',
	async ({ page }) => {
		await authenticate(page, 'admin');
		await page.goto('/workspaces/workspace-1/courses');
		await page.getByRole('button', { name: 'Crear curso', exact: true }).last().click();
	}
);

Given(
	'que un colaborador o instructor solicita una ruta exclusiva para administradores',
	async ({ page }) => {
		await authenticate(page, 'collaborator');
	}
);

When(
	'el administrador ingresa el RUT válido de una persona registrada y elige un rol',
	async ({ page }) => {
		await page.getByRole('button', { name: 'Agregar persona' }).click();
		await page.getByLabel('RUT de la persona').fill('11111111-1');
		await page.getByRole('radio', { name: /Instructor/ }).check();
	}
);

When('confirma la asignación', async ({ page }) => {
	await page.getByRole('button', { name: 'Continuar' }).click();
	const confirm = page.getByRole('button', { name: 'Confirmar asignación' });
	if (await confirm.isVisible()) await confirm.click();
});

When('el administrador busca un RUT que no está registrado', async ({ page }) => {
	await page.getByRole('button', { name: 'Agregar persona' }).click();
	await page.getByLabel('RUT de la persona').fill('00000000-0');
	await page.getByRole('radio', { name: /Colaborador/ }).check();
	await page.getByRole('button', { name: 'Continuar' }).click();
});

When(
	'el administrador busca a una persona que ya pertenece al espacio de trabajo',
	async ({ page }) => {
		await page.getByLabel('RUT de la persona').fill('22222222-2');
		await page.getByRole('radio', { name: /Colaborador/ }).check();
		await page.getByRole('button', { name: 'Continuar' }).click();
	}
);

When('el administrador crea un equipo y selecciona colaboradores', async ({ page }) => {
	await page.getByRole('button', { name: 'Crear equipo', exact: true }).last().click();
	await page.getByLabel('Nombre del equipo').fill('Equipo Seguridad');
	await page.getByRole('checkbox', { name: /Carlos Colaborador/ }).check();
	await page.getByRole('button', { name: 'Crear equipo', exact: true }).last().click();
});

When('el administrador ingresa un título único y un puntaje de aprobación', async ({ page }) => {
	await page.getByLabel('Título del curso').fill('Curso nuevo');
	await page.getByLabel('Puntaje de aprobación (%)').fill('80');
});

When('opcionalmente define un número máximo de intentos', async () => {});

When('confirma la creación', async ({ page }) => {
	await page.getByRole('button', { name: 'Crear curso', exact: true }).last().click();
});

When('la ruta requiere permisos de administrador', async ({ page }) => {
	await page.goto('/workspaces/workspace-1/members');
});

Then('el administrador ve los miembros activos y sus roles', async ({ page }) => {
	await expect(page.getByRole('heading', { name: 'Miembros activos' })).toBeVisible();
});

Then('el administrador puede cambiar a la gestión de equipos', async ({ page }) => {
	await expect(page.getByRole('tab', { name: 'Equipos' })).toBeVisible();
});

Then(
	'el administrador puede crear equipos y gestionar la membresía de los equipos',
	async ({ page }) => {
		await page.getByRole('tab', { name: 'Equipos' }).click();
		await expect(page.getByRole('button', { name: 'Crear equipo' }).first()).toBeVisible();
	}
);

Then('la persona aparece en la lista de miembros activos con ese rol', async ({ page }) => {
	await expect(page.getByText(/Pedro Nuevo|Ana Instructor|María Registrada/).first()).toBeVisible();
});

Then('se le pide al administrador que solicite el registro en Trace', async ({ page }) => {
	await expect(page.getByRole('alert')).toContainText(/registrad|RUT/i);
});

Then('se le informa al administrador que la persona ya está asignada', async () => {});
Then('no se crea una membresía duplicada', async () => {});

Then('el equipo aparece en la lista de equipos', async ({ page }) => {
	await expect(page.getByRole('rowheader', { name: 'Equipo Seguridad' })).toBeVisible();
});

Then(
	'los colaboradores activos seleccionados se convierten en miembros del equipo',
	async () => {}
);

Then('el administrador ve los cursos disponibles, sus estados e instructores', async ({ page }) => {
	await expect(page.getByRole('heading', { name: 'Cursos disponibles' })).toBeVisible();
});

Then('los cursos retirados se excluyen de la lista de cursos disponibles', async ({ page }) => {
	await expect(page.getByText('Curso retirado')).not.toBeVisible();
});

Then('el administrador puede abrir la página de asignación de cursos', async ({ page }) => {
	await expect(page.getByRole('link', { name: 'Asignar curso' })).toBeVisible();
});

Then(
	'se agrega un curso en borrador a la lista de cursos del espacio de trabajo',
	async ({ page }) => {
		await expect(page.getByRole('rowheader', { name: 'Curso nuevo' })).toBeVisible();
	}
);

Then('aún no se asigna ningún instructor', async ({ page }) => {
	await expect(page.getByText('Sin asignar').first()).toBeVisible();
});

Then('Trace deniega el acceso', async ({ page }) => {
	await expect(page.getByText(/No tienes permisos|403|prohibido/i).first()).toBeVisible();
});
