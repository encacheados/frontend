import '../../../app.css';
import type { ComponentProps } from 'svelte';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import AdminHome from './AdminHome.svelte';

const props: ComponentProps<typeof AdminHome> = {
	userName: 'Ana Pérez',
	summary: { activeCourses: 7, draftCourses: 2, enrolledPeople: 35, compliancePercentage: 64 },
	deadlines: [
		{
			id: 'deadline-1',
			courseId: 'course-1',
			courseName: 'Protección de datos',
			dueDate: '2026-10-20'
		},
		{
			id: 'deadline-2',
			courseId: 'course-2',
			courseName: 'Prevención de delitos',
			dueDate: '2026-10-20'
		},
		{
			id: 'deadline-3',
			courseId: 'course-3',
			courseName: 'Política de regalos',
			dueDate: '2026-10-23'
		}
	],
	teamCompliance: [{ teamId: 'team-test', teamName: 'Ventas', compliancePercentage: 64 }]
};

describe('Admin home', () => {
	it('renders the greeting and provided metrics', async () => {
		const screen = await render(AdminHome, props);

		await expect.element(screen.getByRole('heading', { name: 'Hola, Ana Pérez' })).toBeVisible();
		for (const [title, value] of [
			['Cursos activos', '7'],
			['En preparación', '2'],
			['Personas inscritas', '35'],
			['Cumplimiento global', '64%']
		]) {
			const heading = screen.getByRole('heading', { name: title, exact: true }).element();
			const card = heading.closest('[data-slot="card"]');
			expect(card).not.toBeNull();
			expect(card?.querySelector('[data-slot="card-content"]')?.textContent?.trim()).toBe(value);
		}
	});
});
