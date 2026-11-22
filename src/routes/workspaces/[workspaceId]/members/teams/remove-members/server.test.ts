import { describe, expect, it, vi } from 'vitest';
vi.mock('$app/env/private', () => ({ API_URL: 'https://api.test' }));
import { POST } from './+server';

describe('Remove team members bridge', () => {
	it('forwards the selected team and members to the backend', async () => {
		const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 200 }));
		const response = await POST({
			fetch,
			request: new Request('https://frontend.test/remove-members', {
				method: 'POST',
				body: JSON.stringify({ teamId: 'team-1', membersIds: ['person-1', 'person-1'] })
			})
		} as never);
		expect(response.status).toBe(200);
		expect(fetch).toHaveBeenCalledExactlyOnceWith('https://api.test/api/teams/remove-members', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ teamId: 'team-1', membersIds: ['person-1'] })
		});
	});
});
