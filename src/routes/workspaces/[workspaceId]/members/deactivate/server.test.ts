import { describe, expect, it, vi } from 'vitest';
vi.mock('$app/env/private', () => ({ API_URL: 'https://api.test' }));
import { POST } from './+server';

describe('Deactivate workspace member bridge', () => {
	it('deactivates the selected member without changing other workspaces', async () => {
		const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
		const response = await POST({
			fetch,
			request: new Request('https://frontend.test/deactivate', {
				method: 'POST',
				body: JSON.stringify({ userId: 'person-1' })
			})
		} as never);
		expect(response.status).toBe(200);
		expect(fetch).toHaveBeenCalledExactlyOnceWith(
			'https://api.test/api/workspaces/members/person-1',
			{
				method: 'DELETE'
			}
		);
	});
});
