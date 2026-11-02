import { error } from '@sveltejs/kit';
import type { InstructorCourse } from '#lib/types/instructor-home.ts';

export async function getInstructorCourses(
	fetch: typeof globalThis.fetch,
	apiUrl: string
): Promise<InstructorCourse[]> {
	// TODO: Verificar mejor?
	const response = await fetch(`${apiUrl}/api/me/courses`);
	if (!response.ok) error(response.status, 'No se pudieron cargar tus cursos asignados.');
	const { courses } = await response.json();
	return courses as InstructorCourse[];
}
