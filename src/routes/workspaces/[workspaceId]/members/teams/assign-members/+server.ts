import { json, type RequestHandler } from '@sveltejs/kit';
import { requestWorkspaceApi, workspaceApiFailure } from '#lib/server/workspace-api.ts';

export const POST: RequestHandler = async ({ request, fetch }) => {
	try {
		const body: unknown = await request.json();

		if (
			!body ||
			typeof body !== 'object' ||
			!('teamId' in body) ||
			typeof body.teamId !== 'string' ||
			!('membersIds' in body) ||
			!Array.isArray(body.membersIds) ||
			body.membersIds.length === 0 ||
			!body.membersIds.every((id) => typeof id === 'string')
		) {
			return json({ message: 'Selecciona un equipo y al menos un colaborador.' }, { status: 400 });
		}

		await requestWorkspaceApi<void>(fetch, 'teams/assign-members', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				teamId: body.teamId,
				membersIds: [...new Set(body.membersIds)]
			})
		});

		return json({ success: true });
	} catch (cause) {
		if (cause instanceof SyntaxError)
			return json({ message: 'La solicitud no contiene un JSON válido.' }, { status: 400 });

		return workspaceApiFailure(cause);
	}
};
