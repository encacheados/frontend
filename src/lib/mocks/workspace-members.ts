import type { RegisteredPerson, WorkspaceMember } from '#lib/types/workspace-members.ts';

export const registeredPeopleMock: RegisteredPerson[] = [
	{
		id: '11111111-1111-4111-8111-111111111111',
		name: 'Catalina Morales',
		rut: '12345678-5'
	},
	{
		id: '22222222-2222-4222-8222-222222222222',
		name: 'Diego Soto',
		rut: '11111111-1'
	},
	{
		id: '33333333-3333-4333-8333-333333333333',
		name: 'Valentina Rojas',
		rut: '22222222-2'
	},
	{
		id: '44444444-4444-4444-8444-444444444444',
		name: 'Tomás Herrera',
		rut: '8765432-K'
	}
];

export const workspaceMembersMock: WorkspaceMember[] = [
	{
		id: '11111111-1111-4111-8111-111111111111',
		name: 'Catalina Morales',
		rut: '12345678-5',
		role: 'collaborator',
		active: true
	},
	{
		id: '22222222-2222-4222-8222-222222222222',
		name: 'Diego Soto',
		rut: '11111111-1',
		role: 'instructor',
		active: true
	}
];
