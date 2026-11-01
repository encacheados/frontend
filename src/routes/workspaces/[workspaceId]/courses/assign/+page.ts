import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { getWorkspaceCourses } from '#lib/services/course-management.ts';
import { getWorkspaceMembers } from '#lib/services/workspace-members.ts';
import { getWorkspaceTeams } from '#lib/services/team-management.ts';

export const load: PageLoad = async ({ parent }) => {
	const { workspaceContext } = await parent();

	if (workspaceContext.role !== 'admin') {
		error(403, 'No tienes permisos para asignar cursos de este workspace.');
	}

	const [courseList, members, teamList] = await Promise.all([
		getWorkspaceCourses(),
		getWorkspaceMembers(),
		getWorkspaceTeams()
	]);

	return { courseList, members, teamList };
};
