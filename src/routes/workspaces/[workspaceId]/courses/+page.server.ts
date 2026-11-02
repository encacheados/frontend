import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { listWorkspacePages, workspaceLoadFailure } from '#lib/server/workspace-api.ts';
import type { WorkspaceCourse } from '#lib/types/course-management.ts';
export const load: PageServerLoad = async ({ fetch, parent }) => {
	const { workspaceContext } = await parent();
	if (workspaceContext.role !== 'admin')
		error(403, 'No tienes permisos para gestionar cursos de este workspace.');
	try {
		const courses = await listWorkspacePages<WorkspaceCourse>(fetch, 'courses', 'courses');
		return { courseList: { courses, total: courses.length } };
	} catch (cause) {
		workspaceLoadFailure(cause);
	}
};
