import { error } from '@sveltejs/kit';
import type { LayoutLoad } from './$types';
import { getWorkspaceContext, getWorkspaceRole } from '#lib/services/workspace-context.js';

export const load: LayoutLoad = async ({ params }) => {
	const [workspaceContext, role] = await Promise.all([
		getWorkspaceContext(),
		getWorkspaceRole(params.workspaceId)
	]);

	if (!role || params.workspaceId !== workspaceContext.workspace.id) {
		error(404, 'Espacio de trabajo no encontrado.');
	}

	return {
		workspaceContext: {
			...workspaceContext,
			role
		}
	};
};
