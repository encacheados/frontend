export type WorkspaceRole = 'admin' | 'collaborator' | 'instructor';
export type WorkspaceContext = {
	user: {
		id: string;
		name: string;
	};
	workspace: {
		id: string;
		name: string;
		organization: {
			id: string;
			name: string;
		};
	};
};
