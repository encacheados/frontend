import { describe, expect, it, vi } from 'vitest';
vi.mock('$app/env/private', () => ({ API_URL: 'https://api.test' }));
import { GET } from './+server';

describe('Workspace member lookup', () => {
	it('only queries the user and never creates a membership during preview', async () => {
		const person = { id: 'user-id', name: 'Ana', rut: '12345678-5' };
		const fetch = vi.fn().mockResolvedValue(Response.json(person));
		const response = await GET({
			fetch,
			url: new URL('https://frontend.test/lookup?rut=12.345.678-5')
		} as never);
		expect(await response.json()).toEqual(person);
		expect(fetch).toHaveBeenCalledExactlyOnceWith(
			'https://api.test/api/workspaces/members/lookup?rut=12.345.678-5',
			undefined
		);
	});
});
