import type { WorkspaceContext, WorkspaceRole } from '#lib/types/workspace.ts';

export const workspaceContextMock: WorkspaceContext = {
	user: {
		id: 'user-demo',
		name: 'Catalina Morales'
	},
	workspace: {
		id: 'workspace-demo',
		name: 'Capacitación interna'
	}
};

export const workspaceRoleMock: WorkspaceRole = 'collaborator';
