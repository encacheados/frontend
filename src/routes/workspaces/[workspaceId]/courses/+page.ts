import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { getWorkspaceCourses } from '#lib/services/course-management.ts';

export const load: PageLoad = async ({ parent }) => {
	const { workspaceContext } = await parent();

	if (workspaceContext.role !== 'admin') {
		error(403, 'No tienes permisos para gestionar cursos de este workspace.');
	}

	return {
		courseList: await getWorkspaceCourses()
	};
};
