import type { WorkspaceCourse } from '#lib/types/course-management.ts';

export const workspaceCoursesMock: WorkspaceCourse[] = [
	{
		id: '11111111-aaaa-4111-8111-111111111111',
		title: 'Inducción de seguridad',
		status: 'published',
		instructor: {
			id: '22222222-2222-4222-8222-222222222222',
			name: 'Diego Soto',
			status: 'active'
		}
	},
	{
		id: '22222222-aaaa-4222-8222-222222222222',
		title: 'Protección de datos personales',
		status: 'draft',
		instructor: null
	},
	{
		id: '33333333-aaaa-4333-8333-333333333333',
		title: 'Prevención de riesgos',
		status: 'draft',
		instructor: null
	},
	{
		id: '44444444-aaaa-4444-8444-444444444444',
		title: 'Protocolo anterior de seguridad',
		status: 'retired',
		instructor: null
	}
];
