import { registeredPeopleMock, workspaceMembersMock } from '#lib/mocks/workspace-members.ts';
import type {
	AssignWorkspaceMemberInput,
	MemberLookupResult,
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

export async function getWorkspaceMembers(): Promise<WorkspaceMember[]> {
	return structuredClone(workspaceMembersMock);
}

export async function lookupWorkspacePerson(
	rut: string,
	members: WorkspaceMember[]
): Promise<MemberLookupResult> {
	const normalizedRut = normalizeRut(rut);

	const existingMember = members.find((member) => normalizeRut(member.rut) === normalizedRut);

	if (existingMember) {
		return {
			status: 'already_member',
			member: { ...existingMember }
		};
	}

	const person = registeredPeopleMock.find((person) => normalizeRut(person.rut) === normalizedRut);

	if (!person) {
		return { status: 'not_found' };
	}

	return {
		status: 'found',
		person: { ...person }
	};
}

type AssignMemberResult =
	| { status: 'assigned'; member: WorkspaceMember }
	| Exclude<MemberLookupResult, { status: 'found' }>;

export async function assignWorkspaceMember(
	input: AssignWorkspaceMemberInput,
	members: WorkspaceMember[]
): Promise<AssignMemberResult> {
	const result = await lookupWorkspacePerson(input.rut, members);

	if (result.status !== 'found') {
		return result;
	}

	return {
		status: 'assigned',
		member: {
			...result.person,
			role: input.role,
			active: true
		}
	};
}
