import { describe, expect, it, vi } from 'vitest';
vi.mock('$app/env/private', () => ({ API_URL: 'https://api.test' }));
import { listWorkspacePages, requestWorkspaceApi } from './workspace-api';

describe('Workspace API', () => {
	it('collects all pages instead of dropping people beyond the first page', async () => {
		const fetch = vi
			.fn()
			.mockResolvedValueOnce(Response.json({ members: [{ id: 'one' }], total: 2 }))
			.mockResolvedValueOnce(Response.json({ members: [{ id: 'two' }], total: 2 }));
		await expect(listWorkspacePages(fetch, 'workspaces/members', 'members')).resolves.toEqual([
			{ id: 'one' },
			{ id: 'two' }
		]);
		expect(fetch.mock.calls[1][0]).toBe('https://api.test/api/workspaces/members?skip=1&take=100');
	});
	it('maps connection failures to a retryable service error', async () => {
		await expect(
			requestWorkspaceApi(vi.fn().mockRejectedValue(new TypeError('offline')), 'workspaces/members')
		).rejects.toMatchObject({ status: 503 });
	});
});
