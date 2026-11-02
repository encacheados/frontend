import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import {
	listWorkspacePages,
	requestWorkspaceApi,
	workspaceLoadFailure
} from '#lib/server/workspace-api.ts';
import type { WorkspaceTeamList } from '#lib/types/team-management.ts';
import type { WorkspaceMember } from '#lib/types/workspace-members.ts';

export const load: PageServerLoad = async ({ fetch, parent }) => {
	const { workspaceContext } = await parent();
	if (workspaceContext.role !== 'admin')
		error(403, 'No tienes permisos para gestionar usuarios de este workspace.');
	try {
		const [members, teamList] = await Promise.all([
			listWorkspacePages<Omit<WorkspaceMember, 'active'> & { status: 'active' | 'inactive' }>(
				fetch,
				'workspaces/members',
				'members'
			),
			requestWorkspaceApi<WorkspaceTeamList>(fetch, 'teams')
		]);
		return {
			teamList,
			members: members.map(({ status, ...person }) => ({ ...person, active: status === 'active' }))
		};
	} catch (cause) {
		workspaceLoadFailure(cause);
	}
};
