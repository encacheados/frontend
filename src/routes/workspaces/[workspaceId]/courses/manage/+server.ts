import { type RequestHandler } from '@sveltejs/kit';
import { requestWorkspaceApi, workspaceApiFailure } from '#lib/server/workspace-api.ts';
export const POST: RequestHandler = async ({ request, fetch }) => {
	try {
		const body: unknown = await request.json();
		if (!body || typeof body !== 'object' || !('operation' in body))
			return Response.json({ message: 'Solicitud inválida.' }, { status: 400 });
		const input = body as Record<string, unknown>;
		let path: string;
		let payload: Record<string, unknown>;
		switch (input.operation) {
			case 'create-course':
				path = 'courses';
				payload = {
					title: input.title,
					passingScore: input.passingScore,
					...(input.maxAttempts !== undefined ? { maxAttempts: input.maxAttempts } : {})
				};
				break;
			case 'create-team':
				path = 'teams';
				payload = { name: input.name, membersIds: input.membersIds };
				break;
			case 'assign-instructor':
				if (typeof input.courseId !== 'string')
					return Response.json({ message: 'Selecciona un curso.' }, { status: 400 });
				path = `courses/${encodeURIComponent(input.courseId)}/instructor`;
				payload = { instructorRut: input.instructorRut };
				break;
			case 'assign-team':
				path = 'assignments';
				payload = {
					courseId: input.courseId,
					teamId: input.teamId,
					...(input.dueAt !== undefined ? { dueAt: input.dueAt } : {})
				};
				break;
			default:
				return Response.json({ message: 'Operación no permitida.' }, { status: 400 });
		}
		return Response.json(
			await requestWorkspaceApi(fetch, path, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload)
			}),
			{ status: 201 }
		);
	} catch (cause) {
		if (cause instanceof SyntaxError)
			return Response.json(
				{ message: 'La solicitud no contiene un JSON válido.' },
				{ status: 400 }
			);
		return workspaceApiFailure(cause);
	}
};
