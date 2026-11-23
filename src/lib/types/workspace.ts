export interface Workspace {
	id: string;
	name: string;
	role: string;
	members: number;
	companyName: string;
	createdAt: string;
}

export type WorkspaceRole = 'admin' | 'collaborator' | 'instructor' | 'auditor';

export type WorkspaceContext = {
	user: {
		id: string;
		name: string;
	};
	workspace: {
		id: string;
		name: string;
	};
};
