import { error } from '@sveltejs/kit';
import type { Workspace, WorkspaceContext, WorkspaceRole } from '#lib/types/workspace.ts';

const roles = new Set<WorkspaceRole>(['admin', 'instructor', 'collaborator', 'auditor']);

export async function getWorkspaceContext(
	fetch: typeof globalThis.fetch,
	apiUrl: string
): Promise<{ context: WorkspaceContext; role: WorkspaceRole }> {
	const [contextResponse, workspacesResponse] = await Promise.all([
		fetch(`${apiUrl}/api/workspaces/context`),
		fetch(`${apiUrl}/api/me/workspaces`)
	]);

	if (!contextResponse.ok)
		error(contextResponse.status, 'No se pudo cargar el espacio de trabajo.');
	if (!workspacesResponse.ok)
		error(workspacesResponse.status, 'No se pudieron cargar tus espacios de trabajo.');

	const context = (await contextResponse.json()) as WorkspaceContext;
	const workspaces = (await workspacesResponse.json()) as Workspace[];
	const workspace = workspaces.find((item) => item.id === context.workspace.id);
	if (!workspace || !roles.has(workspace.role as WorkspaceRole)) {
		error(404, 'Espacio de trabajo no encontrado.');
	}

	return {
		context,
		role: workspace.role as WorkspaceRole
	};
}
