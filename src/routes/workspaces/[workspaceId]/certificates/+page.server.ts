import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { requestWorkspaceApi, workspaceLoadFailure } from '#lib/server/workspace-api.ts';
import { CERTIFICATES_PAGE_SIZE, type CertificateList } from '#lib/types/certificates.ts';

export const load: PageServerLoad = async ({ fetch, parent, url }) => {
	const { workspaceContext } = await parent();
	if (workspaceContext.role !== 'collaborator')
		error(403, 'Esta sección está disponible para colaboradores del workspace.');

	const requestedPage = url.searchParams.get('page') ?? '1';
	const page = Number(requestedPage);
	if (!Number.isSafeInteger(page) || page < 1 || page > 100_000)
		error(400, 'La página solicitada no es válida.');

	try {
		const skip = (page - 1) * CERTIFICATES_PAGE_SIZE;
		const certificateList = await requestWorkspaceApi<CertificateList>(
			fetch,
			`me/certificates?skip=${skip}&take=${CERTIFICATES_PAGE_SIZE}`
		);
		return { certificateList, page };
	} catch (cause) {
		workspaceLoadFailure(cause);
	}
};
