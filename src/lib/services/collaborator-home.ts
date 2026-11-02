import { error } from '@sveltejs/kit';
import type { AssignedCourse } from '#lib/types/collaborator-home.ts';

export async function getAssignedCourses(fetch: typeof globalThis.fetch, apiUrl: string) {
	const response = await fetch(`${apiUrl}/api/me/assignments`);
	if (!response.ok) error(response.status, 'No se pudieron cargar tus cursos asignados.');
	return (await response.json()) as AssignedCourse[];
}
