import { describe, expect, it, vi } from 'vitest';

vi.mock('$app/env/private', () => ({ API_URL: 'https://api.test' }));

import { POST } from './+server';
import { GET } from './[certificateId]/+server';

const ids = Array.from(
	{ length: 21 },
	(_, index) => `00000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`
);

function postEvent(certificateIds: string[], response: Response) {
	return {
		fetch: vi.fn().mockResolvedValue(response),
		request: new Request('https://frontend.test/certificates/download', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ certificateIds })
		})
	};
}

describe('certificate downloads', () => {
	it('returns the backend PDF with its download headers', async () => {
		const fetch = vi.fn().mockResolvedValue(
			new Response('%PDF-1.4 example', {
				headers: {
					'Content-Type': 'application/pdf',
					'Content-Disposition': 'attachment; filename="seguridad.pdf"'
				}
			})
		);
		const result = await GET({ fetch, params: { certificateId: ids[0] } } as never);
		expect(fetch).toHaveBeenCalledWith(
			`https://api.test/api/me/certificates/${ids[0]}/download`,
			undefined
		);
		expect(result.headers.get('Content-Type')).toBe('application/pdf');
		expect(result.headers.get('Content-Disposition')).toContain('seguridad.pdf');
		expect(result.headers.get('Cache-Control')).toBe('no-store');
		expect(await result.text()).toBe('%PDF-1.4 example');
	});

	it('accepts a ZIP of 20 certificates and rejects 21 before contacting backend', async () => {
		const upstream = new Response('ZIP contents', {
			headers: { 'Content-Type': 'application/zip' }
		});
		const valid = postEvent(ids.slice(0, 20), upstream);
		const result = await POST(valid as never);
		expect(result.status).toBe(200);
		expect(result.headers.get('Content-Type')).toBe('application/zip');
		expect(valid.fetch).toHaveBeenCalledWith(
			'https://api.test/api/me/certificates/download',
			expect.objectContaining({ body: JSON.stringify({ certificateIds: ids.slice(0, 20) }) })
		);

		const excess = postEvent(ids, new Response('never used'));
		const rejected = await POST(excess as never);
		expect(rejected.status).toBe(400);
		expect(excess.fetch).not.toHaveBeenCalled();
	});
});
