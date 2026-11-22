import { json, type RequestHandler } from '@sveltejs/kit';
import { forwardCertificateDownload } from '#lib/server/certificate-download.ts';

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const GET: RequestHandler = async ({ fetch, params }) => {
	if (!params.certificateId || !UUID_V4.test(params.certificateId))
		return json({ message: 'Certificado no válido.' }, { status: 400 });

	return forwardCertificateDownload(
		fetch,
		`me/certificates/${encodeURIComponent(params.certificateId)}/download`
	);
};
