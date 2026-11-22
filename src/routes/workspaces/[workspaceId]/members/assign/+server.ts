import { json, type RequestHandler } from '@sveltejs/kit';
import { requestWorkspaceApi, workspaceApiFailure } from '#lib/server/workspace-api.ts';
import { isValidRut, normalizeRut } from '#lib/services/workspace-members.ts';
import type { RegisteredPerson } from '#lib/types/workspace-members.ts';

export const POST: RequestHandler = async ({ request, fetch }) => {
	try {
		const body: unknown = await request.json();
		if (
			!body ||
			typeof body !== 'object' ||
			!('rut' in body) ||
			typeof body.rut !== 'string' ||
			!isValidRut(body.rut) ||
			!('role' in body) ||
			(body.role !== 'collaborator' && body.role !== 'instructor' && body.role !== 'auditor')
		) {
			return json(
				{ message: 'Ingresa un RUT válido y selecciona un rol permitido.' },
				{ status: 400 }
			);
		}
		const normalized = normalizeRut(body.rut);
		const input = { rut: `${normalized.slice(0, -1)}-${normalized.slice(-1)}`, role: body.role };
		const person = await requestWorkspaceApi<RegisteredPerson>(fetch, 'workspaces/members', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(input)
		});
		return json({ ...person, role: input.role, active: true }, { status: 201 });
	} catch (cause) {
		if (cause instanceof SyntaxError)
			return json({ message: 'La solicitud no contiene un JSON válido.' }, { status: 400 });
		return workspaceApiFailure(cause);
	}
};
