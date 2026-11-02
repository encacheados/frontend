import { json, type RequestHandler } from '@sveltejs/kit';
import { requestWorkspaceApi, workspaceApiFailure } from '#lib/server/workspace-api.ts';
import { isValidRut, normalizeRut } from '#lib/services/workspace-members.ts';

export const GET: RequestHandler = async ({ url, fetch }) => {
	const rut = url.searchParams.get('rut');
	if (!rut || !isValidRut(rut)) return json({ message: 'Ingresa un RUT válido.' }, { status: 400 });
	const normalized = normalizeRut(rut);
	const canonicalRut = `${normalized.slice(0, -1)}-${normalized.slice(-1)}`;
	try {
		return json(
			await requestWorkspaceApi(
				fetch,
				`workspaces/members/lookup?rut=${encodeURIComponent(canonicalRut)}`
			)
		);
	} catch (cause) {
		return workspaceApiFailure(cause);
	}
};
