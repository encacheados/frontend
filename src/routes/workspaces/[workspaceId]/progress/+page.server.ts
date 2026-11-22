import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { requestWorkspaceApi, workspaceLoadFailure } from '#lib/server/workspace-api.ts';
import type { PersonalMetrics } from '#lib/types/metrics.ts';

export const load: PageServerLoad = async ({ fetch, parent }) => {
	const { workspaceContext } = await parent();
	if (workspaceContext.role !== 'collaborator')
		error(403, 'Esta sección está disponible para colaboradores del workspace.');

	try {
		const metrics = await requestWorkspaceApi<PersonalMetrics>(fetch, 'me/metrics');
		return { metrics };
	} catch (cause) {
		workspaceLoadFailure(cause);
	}
};
