import type { InstructorHomeData } from '#lib/types/instructor-home.js';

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
			courseId: 'course-1',
			title: 'Protección de datos personales',
			status: 'draft'
		},
		{
			courseId: 'course-2',
			title: 'Seguridad de la información',
			status: 'published'
		}
	]
};
