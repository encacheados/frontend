import { postWorkspaceRequest } from './workspace-request.ts';
import type {
	AddTeamMembersInput,
	CreateTeamInput,
	CreateTeamResponse,
	RemoveTeamMembersInput
} from '#lib/types/team-management.ts';
export async function createWorkspaceTeam(input: CreateTeamInput, endpoint: string) {
	const result = await postWorkspaceRequest<CreateTeamResponse>(endpoint, {
		operation: 'create-team',
		name: input.name.trim(),
		membersIds: [...new Set(input.membersIds)]
	});
	if (!result.ok)
		return result.status === 409
			? { status: 'duplicate_name' as const }
			: { status: 'invalid_input' as const, message: result.message };
	return { status: 'created' as const, team: result.data };
}

export async function addMembersToTeam(input: AddTeamMembersInput, endpoint: string) {
	const result = await postWorkspaceRequest<{ success: boolean }>(endpoint, {
		teamId: input.teamId,
		membersIds: [...new Set(input.membersIds)]
	});

	if (!result.ok) return { status: 'error' as const, message: result.message };
	return { status: 'added' as const };
}

export async function removeMembersFromTeam(input: RemoveTeamMembersInput, endpoint: string) {
	const result = await postWorkspaceRequest<{ success: boolean }>(endpoint, {
		teamId: input.teamId,
		membersIds: [...new Set(input.membersIds)]
	});
	if (!result.ok) return { status: 'error' as const, message: result.message };
	return { status: 'removed' as const };
}
