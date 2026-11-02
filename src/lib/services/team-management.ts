import { postWorkspaceRequest } from './workspace-request.ts';
import type { CreateTeamInput, CreateTeamResponse } from '#lib/types/team-management.ts';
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
