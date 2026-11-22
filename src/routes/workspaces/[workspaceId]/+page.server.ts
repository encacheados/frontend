import type { PageServerLoad } from './$types';
import { API_URL } from '$app/env/private';
import { getAdminDashboard, getCourseDeadlines } from '#lib/services/admin-dashboard.ts';
import { getAssignedCourses } from '#lib/services/collaborator-home.ts';
import { getInstructorCourses } from '#lib/services/instructor-home.ts';
import { parseDate, today } from '@internationalized/date';

export const load: PageServerLoad = async ({ fetch, parent, url }) => {
	const { workspaceContext } = await parent();

	switch (workspaceContext.role) {
		case 'admin': {
			const timeZone = 'America/Santiago';
			const requestedMonth = url.searchParams.get('month');
			const monthStart =
				requestedMonth && /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(requestedMonth)
					? parseDate(`${requestedMonth}-01`)
					: today(timeZone).set({ day: 1 });
			const from = monthStart.toDate(timeZone).toISOString();
			const to = monthStart.add({ months: 1 }).toDate(timeZone).toISOString();
			const [{ summary, teamCompliance }, deadlines] = await Promise.all([
				getAdminDashboard(fetch, API_URL),
				getCourseDeadlines(fetch, API_URL, from, to, timeZone)
			]);
			return {
				home: {
					role: 'admin' as const,
					summary,
					teamCompliance,
					deadlines,
					calendarMonth: monthStart.toString().slice(0, 7)
				}
			};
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
		case 'auditor':
			return { home: { role: 'auditor' as const } };
	}
};
