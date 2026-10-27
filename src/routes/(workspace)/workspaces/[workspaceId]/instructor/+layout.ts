import { error } from '@sveltejs/kit';
import type { LayoutLoad } from './$types';
import { getInstructorHome } from '#lib/services/instructor-home.js';

export const load: LayoutLoad = async ({ params }) => {
	const instructorHome = await getInstructorHome(params.workspaceId);

	if (!instructorHome) {
		error(404, 'Espacio de trabajo no encontrado.');
	}

	return { instructorHome };
};