import { API_URL } from '$app/env/private';
import { json, type RequestHandler } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ fetch, params }) => {
	if (!params.courseId || !params.moduleId) {
		return json({ message: 'No se encontró el curso o módulo.' }, { status: 400 });
	}
	const response = await fetch(
		`${API_URL}/api/courses/${encodeURIComponent(params.courseId)}/modules/${encodeURIComponent(params.moduleId)}/file/confirm`,
		{ method: 'POST' }
	);

	if (!response.ok) {
		const payload = await response.text();
		return new Response(payload, {
			status: response.status,
			headers: { 'Content-Type': response.headers.get('Content-Type') ?? 'application/json' }
		});
	}

	return json(await response.json());
};
