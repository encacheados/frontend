import { error } from '@sveltejs/kit';
import type {
	AdminDashboardSummary,
	CourseDeadline,
	TeamCompliance
} from '#lib/types/admin-dashboard.ts';

export async function getAdminDashboard(fetch: typeof globalThis.fetch, apiUrl: string) {
	const [summaryResponse, teamsResponse] = await Promise.all([
		fetch(`${apiUrl}/api/dashboard/summary`),
		fetch(`${apiUrl}/api/dashboard/team-compliance`)
	]);

	if (!summaryResponse.ok || !teamsResponse.ok) {
		const failed = !summaryResponse.ok ? summaryResponse : teamsResponse;
		error(failed.status, 'No se pudo cargar el panel de administración.');
	}

	return {
		summary: (await summaryResponse.json()) as AdminDashboardSummary,
		teamCompliance: (await teamsResponse.json()) as TeamCompliance[]
	};
}

export async function getCourseDeadlines(): Promise<CourseDeadline[]> {
	// TODO(backend): add GET /api/dashboard/course-deadlines returning
	// Array<{ id: string; courseId: string; courseName: string; dueDate: string }>,
	// scoped to X-Workspace-Id and available to admins only.
	return [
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
	];
}
