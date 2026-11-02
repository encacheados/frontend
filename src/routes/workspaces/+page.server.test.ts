import { describe, it, expect, vi, beforeEach } from 'vitest';

// Replace the private env module so the test doesn't depend on a real .env file.
// NOTE: this path must match the one imported in +page.server.ts.
vi.mock('$app/env/private', () => ({
	API_URL: 'https://api.test'
}));

import { load } from './+page.server';
import type { PageServerLoadEvent } from './$types';

function makeEvent(fetchMock: ReturnType<typeof vi.fn>) {
	return { fetch: fetchMock } as unknown as PageServerLoadEvent;
}

function jsonResponse(body: unknown, status = 200) {
	return new Response(JSON.stringify(body), {
		status,
		headers: { 'Content-Type': 'application/json' }
	});
}

describe('workspaces load', () => {
	const workspaces = [
		{ id: 'w1', name: 'Personal', companyName: 'C1' },
		{ id: 'w2', name: 'Team', companyName: 'C2' }
	];
	let fetchMock: ReturnType<typeof vi.fn>;

	beforeEach(() => {
		fetchMock = vi.fn();
	});

	it('requests the workspaces endpoint of the backend', async () => {
		fetchMock.mockResolvedValue(jsonResponse(workspaces));

		await load(makeEvent(fetchMock));

		expect(fetchMock).toHaveBeenCalledTimes(1);
		expect(fetchMock.mock.calls[0][0]).toBe('https://api.test/api/me/workspaces');
	});

	it('leaves the auth header to handleFetch instead of setting it itself', async () => {
		fetchMock.mockResolvedValue(jsonResponse(workspaces));

		await load(makeEvent(fetchMock));

		// Called with the URL only: no custom headers or options.
		expect(fetchMock).toHaveBeenCalledWith('https://api.test/api/me/workspaces');
	});

	it('returns the parsed workspaces', async () => {
		fetchMock.mockResolvedValue(jsonResponse(workspaces));

		const result = await load(makeEvent(fetchMock));

		expect(result).toEqual({ workspaces });
	});

	it('returns an empty list when the user has no workspaces', async () => {
		fetchMock.mockResolvedValue(jsonResponse([]));

		const result = await load(makeEvent(fetchMock));

		expect(result).toEqual({ workspaces: [] });
	});

	it('propagates network errors', async () => {
		fetchMock.mockRejectedValue(new Error('connection refused'));

		await expect(load(makeEvent(fetchMock))).rejects.toThrow('connection refused');
	});

	it('propagates errors when the response body is not valid JSON', async () => {
		fetchMock.mockResolvedValue(new Response('<html>Bad gateway</html>', { status: 502 }));

		await expect(load(makeEvent(fetchMock))).rejects.toThrow();
	});

	it('throws an error when the backend responds with a non-2xx status', async () => {
		fetchMock.mockResolvedValue(jsonResponse({ message: 'nope' }, 500));

		await expect(load(makeEvent(fetchMock))).rejects.toMatchObject({ status: 500 });
	});
});
