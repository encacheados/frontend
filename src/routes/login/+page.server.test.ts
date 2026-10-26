import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { RequestEvent } from './$types';

vi.mock('$app/env/private', () => ({
	API_URL: 'https://api.test'
}));

import { actions } from './+page.server';

type Fields = Record<string, string>;

function makeEvent(fields: Fields, fetchMock: ReturnType<typeof vi.fn>) {
	const formData = new FormData();
	for (const [key, value] of Object.entries(fields)) {
		formData.set(key, value);
	}

	const request = new Request('http://localhost/login', {
		method: 'POST',
		body: formData
	});

	const cookies = { set: vi.fn() };

	const event = { request, fetch: fetchMock, cookies } as unknown as RequestEvent;
	return { event, cookies };
}

function jsonResponse(body: unknown, status = 200) {
	return new Response(JSON.stringify(body), {
		status,
		headers: { 'Content-Type': 'application/json' }
	});
}

describe('login action', () => {
	const credentials = { email: 'user@example.com', password: 'hunter2' };
	let fetchMock: ReturnType<typeof vi.fn>;

	beforeEach(() => {
		fetchMock = vi.fn();
	});

	it('sends the credentials to the backend as JSON', async () => {
		fetchMock.mockResolvedValue(jsonResponse({ accessToken: 'abc123' }));
		const { event } = makeEvent(credentials, fetchMock);

		await actions.default(event).catch(() => {}); // ignore the redirect

		expect(fetchMock).toHaveBeenCalledTimes(1);
		const [url, init] = fetchMock.mock.calls[0];
		expect(url).toBe('https://api.test/api/auth/login');
		expect(init.method).toBe('POST');
		expect(init.headers).toMatchObject({ 'Content-Type': 'application/json' });
		expect(JSON.parse(init.body)).toEqual(credentials);
	});

	it('sets an httpOnly session cookie and redirects on success', async () => {
		fetchMock.mockResolvedValue(jsonResponse({ accessToken: 'abc123' }));
		const { event, cookies } = makeEvent(credentials, fetchMock);

		await expect(actions.default(event)).rejects.toMatchObject({
			status: 303,
			location: '/workspaces'
		});

		expect(cookies.set).toHaveBeenCalledWith(
			'session',
			'abc123',
			expect.objectContaining({
				path: '/',
				httpOnly: true,
				secure: true,
				sameSite: 'lax',
				maxAge: 60 * 60 * 24 * 7
			})
		);
	});

	it('returns a 401 failure and sets no cookie when the backend rejects the login', async () => {
		fetchMock.mockResolvedValue(jsonResponse({ message: 'nope' }, 401));
		const { event, cookies } = makeEvent(credentials, fetchMock);

		const result = await actions.default(event);

		expect(result).toMatchObject({
			status: 401,
			data: { invalidCredentials: true }
		});
		expect(cookies.set).not.toHaveBeenCalled();
	});

	it('throws an HTTP error for other backend failures', async () => {
		fetchMock.mockResolvedValue(jsonResponse({}, 500));
		const { event } = makeEvent(credentials, fetchMock);

		await expect(actions.default(event)).rejects.toMatchObject({ status: 500 });
	});

	it('does not swallow network errors from the backend', async () => {
		fetchMock.mockRejectedValue(new Error('connection refused'));
		const { event, cookies } = makeEvent(credentials, fetchMock);

		await expect(actions.default(event)).rejects.toThrow('connection refused');
		expect(cookies.set).not.toHaveBeenCalled();
	});
});
