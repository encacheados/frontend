import type { PageLoad } from './$types';
import { getAssignedCourses } from '#lib/services/collaborator-home.js';

export const load: PageLoad = async ({ params }) => {
	const courses = await getAssignedCourses(params.workspaceId);

	return { courses };
};
