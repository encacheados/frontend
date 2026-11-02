import { json, type RequestHandler } from '@sveltejs/kit';
import { requestWorkspaceApi, workspaceApiFailure } from '#lib/server/workspace-api.ts';
import { isValidRut } from '#lib/services/workspace-members.ts';

export const GET: RequestHandler = async ({ url, fetch }) => {
	const rut = url.searchParams.get('rut');
	if (!rut || !isValidRut(rut)) return json({ message: 'Ingresa un RUT válido.' }, { status: 400 });
	try {
		return json(
			await requestWorkspaceApi(fetch, `workspaces/members/lookup?rut=${encodeURIComponent(rut)}`)
		);
	} catch (cause) {
		return workspaceApiFailure(cause);
	}
};
