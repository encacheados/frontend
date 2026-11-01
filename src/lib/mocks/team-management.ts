import type { WorkspaceTeam } from '#lib/types/team-management.ts';

export const workspaceTeamsMock: WorkspaceTeam[] = [
	{
		id: '55555555-aaaa-4555-8555-555555555555',
		name: 'Equipo de operaciones',
		members: [
			{
				id: '11111111-1111-4111-8111-111111111111',
				name: 'Catalina Morales',
				status: 'active'
			}
		]
	}
];
