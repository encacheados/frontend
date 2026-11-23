import '../../../app.css';
import { getCourseDeadlines } from '#lib/services/admin-dashboard.ts';
import type { ComponentProps } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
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
	it('shows an API deadline on the corresponding day in Santiago', async () => {
		vi.useFakeTimers({ toFake: ['Date'] });
		vi.setSystemTime(new Date('2026-11-16T15:00:00Z'));

		try {
			const courseName = 'Inducción de seguridad en obra';
			const fetchDeadlines = vi.fn<typeof fetch>().mockResolvedValue(
				Response.json({
					events: [
						{
							id: 'deadline-api',
							courseId: 'course-api',
							courseName,
							dueAt: '2026-11-27T01:30:00.000Z'
						}
					]
				})
			);
			const deadlines = await getCourseDeadlines(
				fetchDeadlines,
				'https://api.test',
				'2026-11-01T03:00:00.000Z',
				'2026-12-01T03:00:00.000Z',
				'America/Santiago'
			);
			const screen = await render(AdminHome, { ...props, deadlines });
			const markedDay = screen.getByTitle('1 vencimiento', { exact: true });

			await expect.element(screen.getByText(courseName, { exact: true })).not.toBeInTheDocument();
			await expect.element(markedDay).toBeVisible();
			expect(markedDay.element().textContent?.trim()).toBe('26');
			await markedDay.click();
			await expect.element(screen.getByText(courseName, { exact: true })).toBeVisible();
		} finally {
			vi.useRealTimers();
		}
	});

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
