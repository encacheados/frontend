import type { WorkspaceContext } from '#lib/types/workspace-context.js';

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
