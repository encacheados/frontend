import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import {
	listWorkspacePages,
	requestWorkspaceApi,
	workspaceLoadFailure
} from '#lib/server/workspace-api.ts';
import type { AdminDashboardSummary, TeamCompliance } from '#lib/types/admin-dashboard.ts';
import type { WorkspaceTeamList } from '#lib/types/team-management.ts';
import type { WorkspaceMember } from '#lib/types/workspace-members.ts';

export const load: PageServerLoad = async ({ fetch, parent }) => {
	const { workspaceContext } = await parent();
	if (workspaceContext.role !== 'admin')
		error(403, 'Esta sección está disponible para administradores.');

	try {
		const [summary, compliance, members, teamList] = await Promise.all([
			requestWorkspaceApi<AdminDashboardSummary>(fetch, 'dashboard/summary'),
			requestWorkspaceApi<TeamCompliance[]>(fetch, 'dashboard/team-compliance'),
			listWorkspacePages<Omit<WorkspaceMember, 'active'> & { status: 'active' | 'inactive' }>(
				fetch,
				'workspaces/members?role=collaborator&hasAssignments=true',
				'members'
			),
			requestWorkspaceApi<WorkspaceTeamList>(fetch, 'teams?hasAssignments=true')
		]);

		return {
			summary,
			compliance,
			teams: teamList.teams
				.map(({ id, name }) => ({ id, name }))
				.sort((a, b) => a.name.localeCompare(b.name, 'es')),
			members: members
				.map(({ id, name, status }) => ({
					id,
					name,
					status,
					teams: teamList.teams
						.filter((team) => team.members.some((person) => person.id === id))
						.map(({ id, name }) => ({ id, name }))
				}))
				.sort((a, b) => a.name.localeCompare(b.name, 'es'))
		};
	} catch (cause) {
		workspaceLoadFailure(cause);
	}
};
