import type { WorkspaceContext } from '#lib/types/workspace-context.js';
import { workspaceContextMock } from '#lib/mocks/workspace-context.js';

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
