import { listWorkspacePages, requestWorkspaceApi } from './workspace-api.ts';
import type { WorkspaceCourse } from '#lib/types/course-management.ts';
import type { WorkspaceMember } from '#lib/types/workspace-members.ts';
import type { WorkspaceTeamList } from '#lib/types/team-management.ts';
export async function loadCourseManagement(fetch: typeof globalThis.fetch) {
	const [courses, people, teamList] = await Promise.all([
		listWorkspacePages<WorkspaceCourse>(fetch, 'courses', 'courses'),
		listWorkspacePages<Omit<WorkspaceMember, 'active'> & { status: string }>(
			fetch,
			'workspaces/members',
			'members'
		),
		requestWorkspaceApi<WorkspaceTeamList>(fetch, 'teams')
	]);
	return {
		courseList: { courses, total: courses.length },
		members: people.map(({ status, ...person }) => ({ ...person, active: status === 'active' })),
		teamList
	};
}
