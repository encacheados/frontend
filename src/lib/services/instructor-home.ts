import type { InstructorCourse } from '#lib/types/instructor-home.ts';

export async function getInstructorCourses(): Promise<InstructorCourse[]> {
	// TODO(backend): add GET /api/instructor/courses returning
	// Array<{ courseId: string; title: string; status: 'draft' | 'published' }>,
	// scoped to X-Workspace-Id and containing only courses available to this instructor.
	return [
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
	];
}
