import { describe, expect, it, vi } from 'vitest';
vi.mock('$app/env/private', () => ({ API_URL: 'https://api.test' }));
import { POST } from './+server';

function event(body: unknown, response: Response) {
	const fetch = vi.fn().mockResolvedValue(response);
	return {
		fetch,
		request: new Request('https://frontend.test/members/assign', {
			method: 'POST',
			body: JSON.stringify(body)
		})
	};
}

describe('Workspace member API bridge', () => {
	it('normalizes the RUT and sends only membership fields to the backend', async () => {
		const person = { id: '11111111-1111-4111-8111-111111111111', name: 'Ana', rut: '12345678-5' };
		const input = event(
			{ rut: '12.345.678-5', role: 'instructor', active: false },
			Response.json(person)
		);
		const response = await POST(input as never);
		expect(input.fetch).toHaveBeenCalledWith(
			'https://api.test/api/workspaces/members',
			expect.objectContaining({ body: JSON.stringify({ rut: '12345678-5', role: 'instructor' }) })
		);
		expect(response.status).toBe(201);
		expect(await response.json()).toEqual({ ...person, role: 'instructor', active: true });
	});
	it('forwards the auditor role for a registered person', async () => {
		const person = {
			id: '22222222-2222-4222-8222-222222222222',
			name: 'Valentina',
			rut: '22222222-2'
		};
		const input = event({ rut: person.rut, role: 'auditor' }, Response.json(person));
		const response = await POST(input as never);
		expect(input.fetch).toHaveBeenCalledWith(
			'https://api.test/api/workspaces/members',
			expect.objectContaining({ body: JSON.stringify({ rut: person.rut, role: 'auditor' }) })
		);
		expect(response.status).toBe(201);
	});
	it.each([404, 409, 500])(
		'preserves backend status %i without pretending credentials are invalid',
		async (status) => {
			const response = await POST(
				event(
					{ rut: '12345678-5', role: 'collaborator' },
					Response.json({ message: 'Backend detail' }, { status })
				) as never
			);
			expect(response.status).toBe(status);
			expect((await response.json()).message).toBe(
				status === 500
					? 'El servidor no pudo completar la solicitud. Inténtalo nuevamente.'
					: 'Backend detail'
			);
		}
	);
	it('rejects unsupported roles before calling the backend', async () => {
		const input = event({ rut: '12345678-5', role: 'admin' }, Response.json({}));
		expect((await POST(input as never)).status).toBe(400);
		expect(input.fetch).not.toHaveBeenCalled();
	});
});
