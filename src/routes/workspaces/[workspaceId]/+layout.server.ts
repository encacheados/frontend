import type { LayoutServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { getWorkspaceContext } from '#lib/services/workspace-context.ts';
import { API_URL } from '$app/env/private';

export const load: LayoutServerLoad = async ({ fetch, params }) => {
	const { context, role } = await getWorkspaceContext(fetch, API_URL);
	if (params.workspaceId !== context.workspace.id) {
		error(404, 'Espacio de trabajo no encontrado.');
	}
	return { workspaceContext: { ...context, role } };
};
