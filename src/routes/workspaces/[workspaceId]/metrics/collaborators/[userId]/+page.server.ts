import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { requestWorkspaceApi, workspaceLoadFailure } from '#lib/server/workspace-api.ts';
import type { CollaboratorMetrics } from '#lib/types/admin-metrics.ts';

export const load: PageServerLoad = async ({ fetch, parent, params }) => {
	const { workspaceContext } = await parent();
	if (workspaceContext.role !== 'admin')
		error(403, 'Esta sección está disponible para administradores.');
	try {
		return {
			metrics: await requestWorkspaceApi<CollaboratorMetrics>(
				fetch,
				`metrics/collaborators/${encodeURIComponent(params.userId)}`
			)
		};
	} catch (cause) {
		workspaceLoadFailure(cause);
	}
};
