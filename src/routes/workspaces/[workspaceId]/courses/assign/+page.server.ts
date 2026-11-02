import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { loadCourseManagement } from '#lib/server/course-management.ts';
import { workspaceLoadFailure } from '#lib/server/workspace-api.ts';
export const load: PageServerLoad = async ({ fetch, parent }) => {
	const { workspaceContext } = await parent();
	if (workspaceContext.role !== 'admin')
		error(403, 'No tienes permisos para asignar cursos de este workspace.');
	try {
		return await loadCourseManagement(fetch);
	} catch (cause) {
		workspaceLoadFailure(cause);
	}
};
