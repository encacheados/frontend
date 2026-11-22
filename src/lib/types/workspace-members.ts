import type { WorkspaceRole } from './workspace.ts';

export type AssignableWorkspaceRole = Extract<
	WorkspaceRole,
	'collaborator' | 'instructor' | 'auditor'
>;

export type RegisteredPerson = {
	id: string;
	name: string;
	rut: string;
};

export type WorkspaceMember = RegisteredPerson & {
	role: WorkspaceRole;
	active: boolean;
};

export type AssignWorkspaceMemberInput = {
	rut: string;
	role: AssignableWorkspaceRole;
};

export type MemberLookupResult =
	| { status: 'found'; person: RegisteredPerson }
	| { status: 'not_found' }
	| { status: 'already_member'; member: WorkspaceMember };
