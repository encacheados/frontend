import { error } from '@sveltejs/kit';
import type { LayoutLoad } from './$types';
import { getWorkspaceContext } from '#lib/services/workspace-context.js';

export const load: LayoutLoad = async ({ params }) => {
	const workspaceContext = await getWorkspaceContext();
	if (params.workspaceId !== workspaceContext.workspace.id) {
		error(404, 'Espacio de trabajo no encontrado.');
	}

	return { workspaceContext };
};
