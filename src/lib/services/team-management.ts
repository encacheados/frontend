import { workspaceTeamsMock } from '#lib/mocks/team-management.ts';
import type { WorkspaceMember } from '#lib/types/workspace-members.ts';
import type {
	CreateTeamInput,
	CreateTeamResponse,
	WorkspaceTeam,
	WorkspaceTeamList
} from '#lib/types/team-management.ts';

type CreateTeamResult =
	| { status: 'created'; team: CreateTeamResponse }
	| { status: 'duplicate_name' }
	| { status: 'invalid_input'; message: string };

export async function getWorkspaceTeams(): Promise<WorkspaceTeamList> {
	const teams = structuredClone(workspaceTeamsMock).sort((a, b) =>
		a.name.localeCompare(b.name, 'es')
	);

	return { teams };
}

export async function createWorkspaceTeam(
	input: CreateTeamInput,
	existingTeams: WorkspaceTeam[],
	workspaceMembers: WorkspaceMember[]
): Promise<CreateTeamResult> {
	const name = input.name.trim();
	const membersIds = [...new Set(input.membersIds)];

	if (!name) {
		return {
			status: 'invalid_input',
			message: 'Ingresa el nombre del equipo.'
		};
	}

	if (existingTeams.some((team) => team.name === name)) {
		return { status: 'duplicate_name' };
	}

	const hasInvalidMember = membersIds.some(
		(id) =>
			!workspaceMembers.some(
				(member) => member.id === id && member.active && member.role === 'collaborator'
			)
	);

	if (hasInvalidMember) {
		return {
			status: 'invalid_input',
			message: 'Solo puedes agregar colaboradores activos de este workspace.'
		};
	}

	return {
		status: 'created',
		team: {
			id: crypto.randomUUID(),
			name,
			members: membersIds
		}
	};
}
