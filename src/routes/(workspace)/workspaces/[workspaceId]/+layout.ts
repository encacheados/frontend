import { error } from '@sveltejs/kit';
import type { LayoutLoad } from './$types';
import { getCollaboratorHomeContext } from '#lib/services/collaborator-home.js';

export const load: LayoutLoad = async ({ params }) => {
	const workspaceContext = await getCollaboratorHomeContext(params.workspaceId);
	if (!workspaceContext) error(404, 'Espacio de trabajo no encontrado.');
	return { workspaceContext };
};
