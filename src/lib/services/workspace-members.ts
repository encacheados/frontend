import { postWorkspaceRequest, getWorkspaceRequest } from './workspace-request.ts';
import type {
	AssignWorkspaceMemberInput,
	MemberLookupResult,
	RegisteredPerson,
	WorkspaceMember
} from '#lib/types/workspace-members.ts';

export function normalizeRut(rut: string): string {
	return rut.replace(/[.\s-]/g, '').toUpperCase();
}

export function isValidRut(rut: string): boolean {
	const normalized = normalizeRut(rut);

	if (!/^\d{7,8}[\dK]$/.test(normalized)) return false;

	const body = normalized.slice(0, -1);
	const verifier = normalized.slice(-1);

	if (Number(body) === 0) return false;

	let sum = 0;
	let multiplier = 2;

	for (let index = body.length - 1; index >= 0; index--) {
		sum += Number(body[index]) * multiplier;
		multiplier = multiplier === 7 ? 2 : multiplier + 1;
	}

	const remainder = 11 - (sum % 11);
	const expected = remainder === 11 ? '0' : remainder === 10 ? 'K' : String(remainder);

	return verifier === expected;
}

export async function lookupWorkspacePerson(
	rut: string,
	members: WorkspaceMember[],
	endpoint: string
): Promise<MemberLookupResult | { status: 'error'; message: string }> {
	const normalized = normalizeRut(rut);
	const existing = members.find(
		(member) => member.active && normalizeRut(member.rut) === normalized
	);
	if (existing) return { status: 'already_member', member: existing };
	const result = await getWorkspaceRequest<RegisteredPerson>(
		`${endpoint}?rut=${encodeURIComponent(rut)}`
	);
	if (!result.ok)
		return result.status === 404
			? { status: 'not_found' }
			: { status: 'error', message: result.message };
	return { status: 'found', person: result.data };
}

export async function assignWorkspaceMember(input: AssignWorkspaceMemberInput, endpoint: string) {
	const result = await postWorkspaceRequest<WorkspaceMember>(endpoint, input);
	if (!result.ok)
		return {
			status: 'error' as const,
			message:
				result.status === 404
					? 'No hay una persona registrada con este RUT. Pídele que se registre en Trace antes de agregarla.'
					: result.message
		};
	return { status: 'assigned' as const, member: result.data };
}
