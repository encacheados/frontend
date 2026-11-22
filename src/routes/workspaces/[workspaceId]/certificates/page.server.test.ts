import { describe, expect, it, vi } from 'vitest';

vi.mock('$app/env/private', () => ({ API_URL: 'https://api.test' }));

import { load } from './+page.server';

function loadEvent(role: string, page = '1') {
	const fetch = vi.fn().mockResolvedValue(
		Response.json({
			certificates: [
				{
					id: '11111111-1111-4111-8111-111111111111',
					courseId: '22222222-2222-4222-8222-222222222222',
					courseTitle: 'Seguridad en obra',
					issuedAt: '2026-11-22T12:00:00.000Z',
					fileName: 'seguridad-en-obra.pdf'
				}
			],
			total: 21
		})
	);
	return {
		fetch,
		parent: vi.fn().mockResolvedValue({ workspaceContext: { role } }),
		url: new URL(`https://frontend.test/workspaces/example/certificates?page=${page}`)
	};
}

describe('certificates page load', () => {
	it('loads only the requested page for a collaborator', async () => {
		const event = loadEvent('collaborator', '2');
		const result = await load(event as never);
		expect(event.fetch).toHaveBeenCalledWith(
			'https://api.test/api/me/certificates?skip=20&take=20',
			undefined
		);
		expect(result).toMatchObject({ page: 2, certificateList: { total: 21 } });
	});

	it('rejects other roles and invalid pagination before requesting certificates', async () => {
		const adminEvent = loadEvent('admin');
		await expect(load(adminEvent as never)).rejects.toMatchObject({ status: 403 });
		expect(adminEvent.fetch).not.toHaveBeenCalled();

		const invalidPage = loadEvent('collaborator', '0');
		await expect(load(invalidPage as never)).rejects.toMatchObject({ status: 400 });
		expect(invalidPage.fetch).not.toHaveBeenCalled();
	});
});
