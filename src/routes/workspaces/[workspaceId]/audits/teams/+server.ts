import { json, type RequestHandler } from '@sveltejs/kit';
import { requestWorkspaceApi, workspaceApiFailure } from '#lib/server/workspace-api.ts';
import type { AuditTeamsResponse } from '#lib/types/audit-creation.ts';

export const GET: RequestHandler = async ({ url, fetch }) => {
	const courseId = url.searchParams.get('courseId');
	if (!courseId) return json({ message: 'Selecciona un curso.' }, { status: 400 });
	try {
		return json(
			await requestWorkspaceApi<AuditTeamsResponse>(
				fetch,
				`courses/${encodeURIComponent(courseId)}/audit-teams`
			)
		);
	} catch (cause) {
		return workspaceApiFailure(cause);
	}
};
