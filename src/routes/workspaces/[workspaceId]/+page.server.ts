import type { PageServerLoad } from './$types';
import { API_URL } from '$app/env/private';
import { getAdminDashboard, getCourseDeadlines } from '#lib/services/admin-dashboard.ts';
import { getAssignedCourses } from '#lib/services/collaborator-home.ts';
import { getInstructorCourses } from '#lib/services/instructor-home.ts';
import { today } from '@internationalized/date';

export const load: PageServerLoad = async ({ fetch, parent }) => {
	const { workspaceContext } = await parent();

	switch (workspaceContext.role) {
		case 'admin': {
			const timeZone = 'America/Santiago';
			const monthStart = today(timeZone).set({ day: 1 });
			const from = monthStart.toDate(timeZone).toISOString();
			const to = monthStart.add({ months: 1 }).toDate(timeZone).toISOString();
			const [{ summary, teamCompliance }, deadlines] = await Promise.all([
				getAdminDashboard(fetch, API_URL),
				getCourseDeadlines(fetch, API_URL, from, to, timeZone)
			]);
			return { home: { role: 'admin' as const, summary, teamCompliance, deadlines } };
		}
		case 'collaborator':
			return {
				home: {
					role: 'collaborator' as const,
					courses: await getAssignedCourses(fetch, API_URL)
				}
			};
		case 'instructor':
			return {
				home: { role: 'instructor' as const, courses: await getInstructorCourses(fetch, API_URL) }
			};
	}
};
