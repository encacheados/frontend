import { API_URL } from '$app/env/private';
import { type RequestHandler } from '@sveltejs/kit';

type UploadRequest = {
	moduleId?: string;
	name?: string;
	fileName: string;
	mimeType: string;
	sizeBytes: number;
};

export const POST: RequestHandler = async ({ request, fetch, params }) => {
	if (!params.courseId)
		return Response.json({ message: 'No se encontró el curso.' }, { status: 400 });
	const body = (await request.json()) as UploadRequest;
	if (!body.fileName || !body.mimeType || !Number.isFinite(body.sizeBytes)) {
		return Response.json({ message: 'Faltan los datos del archivo.' }, { status: 400 });
	}

	const courseUrl = `${API_URL}/api/courses/${encodeURIComponent(params.courseId)}`;
	let moduleId = body.moduleId;
	let module: unknown;

	if (!moduleId) {
		if (!body.name?.trim())
			return Response.json({ message: 'El nombre del módulo es obligatorio.' }, { status: 400 });
		const createResponse = await fetch(`${courseUrl}/modules`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ name: body.name.trim() })
		});
		if (!createResponse.ok) return backendError(createResponse);
		module = await createResponse.json();
		moduleId = (module as { id: string }).id;
	}

	const uploadResponse = await fetch(`${courseUrl}/modules/${encodeURIComponent(moduleId)}/file`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			fileName: body.fileName,
			mimeType: body.mimeType,
			sizeBytes: body.sizeBytes
		})
	});
	if (!uploadResponse.ok) return backendError(uploadResponse);

	return Response.json({ moduleId, module, ...(await uploadResponse.json()) });
};

async function backendError(response: Response) {
	const payload = await response.text();
	return new Response(payload, {
		status: response.status,
		headers: { 'Content-Type': response.headers.get('Content-Type') ?? 'application/json' }
	});
}
