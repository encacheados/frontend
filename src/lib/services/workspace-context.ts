import type { WorkspaceContext, WorkspaceRole } from '#lib/types/workspace-context.js';
import { workspaceContextMock, workspaceRoleMock } from '#lib/mocks/workspace-context.js';

export async function getWorkspaceContext(): Promise<WorkspaceContext> {
	return {
		user: { ...workspaceContextMock.user },
		workspace: {
			...workspaceContextMock.workspace,
			organization: {
				...workspaceContextMock.workspace.organization
			}
		}
	};
}

export async function getWorkspaceRole(workspaceId: string): Promise<WorkspaceRole | null> {
	if (workspaceId !== workspaceContextMock.workspace.id) return null;

	return workspaceRoleMock;
}
