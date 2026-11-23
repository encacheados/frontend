import { json, type RequestHandler } from '@sveltejs/kit';
import { forwardCertificateDownload } from '#lib/server/certificate-download.ts';
import { MAX_CERTIFICATES_PER_DOWNLOAD } from '#lib/types/certificates.ts';

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const POST: RequestHandler = async ({ request, fetch }) => {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return json({ message: 'La solicitud no contiene un JSON válido.' }, { status: 400 });
	}

	const certificateIds =
		body && typeof body === 'object' && 'certificateIds' in body ? body.certificateIds : null;
	if (
		!Array.isArray(certificateIds) ||
		certificateIds.length === 0 ||
		certificateIds.length > MAX_CERTIFICATES_PER_DOWNLOAD ||
		!certificateIds.every((id) => typeof id === 'string' && UUID_V4.test(id)) ||
		new Set(certificateIds).size !== certificateIds.length
	) {
		return json(
			{ message: `Selecciona entre 1 y ${MAX_CERTIFICATES_PER_DOWNLOAD} certificados distintos.` },
			{ status: 400 }
		);
	}

	return forwardCertificateDownload(fetch, 'me/certificates/download', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ certificateIds })
	});
};
