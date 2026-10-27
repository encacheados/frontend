import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import {
	getAdminDashboardSummary,
	getCourseDeadlines,
	getTeamCompliance
} from '#lib/services/admin-dashboard.js';
import { getAssignedCourses } from '#lib/services/collaborator-home.js';
import { getInstructorHome } from '#lib/services/instructor-home.js';

export const load: PageLoad = async ({ parent, params }) => {
	const { workspaceContext } = await parent();

	switch (workspaceContext.role) {
		case 'admin': {
			const [summary, deadlines, teamCompliance] = await Promise.all([
				getAdminDashboardSummary(),
				getCourseDeadlines(),
				getTeamCompliance()
			]);

			return {
				home: {
					role: 'admin' as const,
					summary,
					deadlines,
					teamCompliance
				}
			};
		}

		case 'collaborator': {
			const courses = await getAssignedCourses(params.workspaceId);

			return {
				home: {
					role: 'collaborator' as const,
					courses
				}
			};
		}

		case 'instructor': {
			const instructorHome = await getInstructorHome(params.workspaceId);

			if (!instructorHome) {
				error(404, 'No se encontró la información del instructor.');
			}

			return {
				home: {
					role: 'instructor' as const,
					courses: instructorHome.courses
				}
			};
		}
	}
};
