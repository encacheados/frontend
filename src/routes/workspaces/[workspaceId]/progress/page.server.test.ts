import { describe, expect, it, vi } from 'vitest';

vi.mock('$app/env/private', () => ({ API_URL: 'https://api.test' }));

import { load } from './+page.server';

const metrics = {
	summary: { assigned: 2, completed: 1, overdueIncomplete: 0, active: 1 },
	courses: []
};

describe('collaborator metrics page load', () => {
	it('loads metrics from the workspace API for a collaborator', async () => {
		const fetch = vi.fn().mockResolvedValue(Response.json(metrics));
		const result = await load({
			fetch,
			parent: vi.fn().mockResolvedValue({ workspaceContext: { role: 'collaborator' } })
		} as never);

		expect(fetch).toHaveBeenCalledExactlyOnceWith('https://api.test/api/me/metrics', undefined);
		expect(result).toEqual({ metrics });
	});

	it('does not request collaborator metrics for another role', async () => {
		const fetch = vi.fn();
		await expect(
			load({
				fetch,
				parent: vi.fn().mockResolvedValue({ workspaceContext: { role: 'admin' } })
			} as never)
		).rejects.toMatchObject({ status: 403 });
		expect(fetch).not.toHaveBeenCalled();
	});
});
