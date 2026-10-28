import type { WorkspaceContext, WorkspaceRole } from '#lib/types/workspace-context.js';

export const workspaceContextMock: WorkspaceContext = {
	user: {
		id: 'user-demo',
		name: 'Catalina Morales'
	},
	workspace: {
		id: 'workspace-demo',
		name: 'Capacitación interna',
		organization: {
			id: 'organization-demo',
			name: 'Empresa Demo'
		}
	}
};

export const workspaceRoleMock: WorkspaceRole = 'collaborator';
