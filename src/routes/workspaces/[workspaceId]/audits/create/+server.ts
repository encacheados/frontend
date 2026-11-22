import { json, type RequestHandler } from '@sveltejs/kit';
import { requestWorkspaceApi, workspaceApiFailure } from '#lib/server/workspace-api.ts';
import type { CreatedAudit } from '#lib/types/audit-creation.ts';

export const POST: RequestHandler = async ({ request, fetch }) => {
	let input: unknown;
	try {
		input = await request.json();
	} catch {
		return json({ message: 'La solicitud no contiene un JSON válido.' }, { status: 400 });
	}
	if (
		!input ||
		typeof input !== 'object' ||
		!('courseId' in input) ||
		typeof input.courseId !== 'string' ||
		!('auditorId' in input) ||
		typeof input.auditorId !== 'string' ||
		!('teamIds' in input) ||
		!Array.isArray(input.teamIds) ||
		input.teamIds.length === 0 ||
		input.teamIds.length > 100 ||
		input.teamIds.some((id: unknown) => typeof id !== 'string') ||
		new Set(input.teamIds).size !== input.teamIds.length
	) {
		return json(
			{ message: 'Selecciona un curso, un auditor y al menos un equipo válido.' },
			{ status: 400 }
		);
	}
	try {
		return json(
			await requestWorkspaceApi<CreatedAudit>(fetch, 'audits', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(input)
			}),
			{ status: 201 }
		);
	} catch (cause) {
		return workspaceApiFailure(cause);
	}
};
