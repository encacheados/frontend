import type { InstructorHomeData } from '#lib/types/instructor-home.ts';

export const instructorHomeMock: InstructorHomeData = {
	user: {
		id: 'instructor-demo',
		name: 'Catalina Morales'
	},
	workspace: {
		id: 'workspace-demo',
		name: 'Capacitación interna'
	},
	courses: [
		{
			id: 'course-1',
			title: 'Protección de datos personales',
			status: 'draft'
		},
		{
			id: 'course-2',
			title: 'Seguridad de la información',
			status: 'published'
		}
	]
};
