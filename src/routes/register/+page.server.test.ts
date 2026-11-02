import { describe, expect, it, vi } from 'vitest';

vi.mock('$app/env/private', () => ({
	API_URL: 'https://api.test'
}));

import { actions } from './+page.server';

function makeEvent(form: FormData, fetchMock = vi.fn(), cookies = { set: vi.fn() }) {
	return {
		request: new Request('https://app.test/register', { method: 'POST', body: form }),
		fetch: fetchMock,
		cookies
	} as never;
}

function validForm(overrides: Record<string, string> = {}) {
	const form = new FormData();
	for (const [name, value] of Object.entries({
		firstname: 'Ana',
		lastname: 'García',
		rut: '12345678-9',
		email: 'ana@example.com',
		password: 'secret123',
		passwordConfirmation: 'secret123',
		...overrides
	})) {
		form.set(name, value);
	}
	return form;
}

describe('register action', () => {
	it('rejects mismatched passwords without calling the API', async () => {
		const fetchMock = vi.fn();

		const result = await actions.default(
			makeEvent(validForm({ passwordConfirmation: 'different' }), fetchMock)
		);

		expect(result).toMatchObject({
			status: 400,
			data: {
				passwordMismatch: true
			}
		});
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it('rejects incomplete forms before calling the API', async () => {
		const fetchMock = vi.fn();
		const form = validForm();
		form.delete('rut');

		const result = await actions.default(makeEvent(form, fetchMock));

		expect(result).toMatchObject({
			status: 400,
			data: {
				missingField: true,
				rut: ''
			}
		});
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it('sends the first and last names separated by a space', async () => {
		const fetchMock = vi
			.fn()
			.mockResolvedValue(new Response(JSON.stringify({ accessToken: 'token' }), { status: 200 }));
		const cookies = { set: vi.fn() };

		await expect(
			actions.default(
				makeEvent(validForm({ firstname: ' Ana ', lastname: ' García ' }), fetchMock, cookies)
			)
		).rejects.toMatchObject({ status: 303, location: '/workspaces' });

		expect(fetchMock).toHaveBeenCalledWith(
			'https://api.test/api/auth/signup',
			expect.objectContaining({
				method: 'POST',
				body: expect.stringContaining('"name":"Ana García"')
			})
		);
		expect(cookies.set).toHaveBeenCalledWith('session', 'token', expect.any(Object));
	});
});
