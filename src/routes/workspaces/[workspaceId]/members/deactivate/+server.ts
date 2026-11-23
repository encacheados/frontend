import { json, type RequestHandler } from '@sveltejs/kit';
import { requestWorkspaceApi, workspaceApiFailure } from '#lib/server/workspace-api.ts';

export const POST: RequestHandler = async ({ request, fetch }) => {
	try {
		const body: unknown = await request.json();
		if (!body || typeof body !== 'object' || !('userId' in body) || typeof body.userId !== 'string')
			return json({ message: 'Selecciona una persona válida.' }, { status: 400 });
		await requestWorkspaceApi<void>(
			fetch,
			`workspaces/members/${encodeURIComponent(body.userId)}`,
			{
				method: 'DELETE'
			}
		);
		return json({ success: true });
	} catch (cause) {
		if (cause instanceof SyntaxError)
			return json({ message: 'La solicitud no contiene un JSON válido.' }, { status: 400 });
		return workspaceApiFailure(cause);
	}
};
