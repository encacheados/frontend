import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { getWorkspaceMembers } from '#lib/services/workspace-members.ts';

export const load: PageLoad = async ({ parent }) => {
	const { workspaceContext } = await parent();

	if (workspaceContext.role !== 'admin') {
		error(403, 'No tienes permisos para gestionar usuarios de este workspace.');
	}

	return {
		members: await getWorkspaceMembers()
	};
};
