export type TeamMember = {
	id: string;
	name: string;
	status: 'active' | 'inactive';
};

export type WorkspaceTeam = {
	id: string;
	name: string;
	members: TeamMember[];
};

export type WorkspaceTeamList = {
	teams: WorkspaceTeam[];
};

export type CreateTeamInput = {
	name: string;
	membersIds: string[];
};

export type CreateTeamResponse = {
	id: string;
	name: string;
	members: string[];
};

export type AddTeamMembersInput = {
	teamId: string;
	membersIds: string[];
};

export type RemoveTeamMembersInput = AddTeamMembersInput;
