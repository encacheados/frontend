import { error } from '@sveltejs/kit';
import { parseAbsolute, toCalendarDate } from '@internationalized/date';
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

export async function getCourseDeadlines(
	fetch: typeof globalThis.fetch,
	apiUrl: string,
	from: string,
	to: string,
	timeZone: string
): Promise<CourseDeadline[]> {
	const query = new URLSearchParams({ from, to });
	const response = await fetch(`${apiUrl}/api/dashboard/deadlines?${query}`);

	if (!response.ok) {
		error(response.status, 'No se pudieron cargar los vencimientos.');
	}

	const { events } = (await response.json()) as {
		events: { id: string; courseId: string; courseName: string; dueAt: string }[];
	};

	return events.map(({ id, courseId, courseName, dueAt }) => ({
		id,
		courseId,
		courseName,
		dueDate: toCalendarDate(parseAbsolute(dueAt, timeZone)).toString()
	}));
}
