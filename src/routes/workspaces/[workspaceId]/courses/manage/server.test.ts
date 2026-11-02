import { describe, expect, it, vi } from 'vitest';
vi.mock('$app/env/private', () => ({ API_URL: 'https://api.test' }));
import { POST } from './+server';

function event(body: unknown, response = Response.json({ id: 'created' })) {
	const fetch = vi.fn().mockResolvedValue(response);
	return {
		fetch,
		request: new Request('https://frontend.test/manage', {
			method: 'POST',
			body: JSON.stringify(body)
		})
	};
}

describe('Course management API bridge', () => {
	it.each([
		{
			operation: 'create-course',
			path: 'courses',
			fields: { title: 'Seguridad', passingScore: 70 }
		},
		{
			operation: 'create-team',
			path: 'teams',
			fields: { name: 'Ventas', membersIds: ['user-id'] }
		},
		{
			operation: 'assign-instructor',
			path: 'courses/course-id/instructor',
			fields: { courseId: 'course-id', instructorRut: '11111111-1' }
		},
		{
			operation: 'assign-team',
			path: 'assignments',
			fields: { courseId: 'course-id', teamId: 'team-id', dueAt: '2035-01-01T12:00:00Z' }
		}
	])(
		'forwards $operation to its backend endpoint without accepting workspace or role overrides',
		async ({ operation, path, fields }) => {
			const input = event({
				operation,
				...fields,
				workspaceId: 'another-workspace',
				role: 'admin'
			});
			const response = await POST(input as never);
			expect(response.status).toBe(201);
			const expected = { ...fields } as Record<string, unknown>;
			if (operation === 'assign-instructor') delete expected.courseId;
			expect(input.fetch).toHaveBeenCalledExactlyOnceWith(`https://api.test/api/${path}`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(expected)
			});
		}
	);

	it.each([400, 401, 403, 404, 409, 503])(
		'preserves backend status %i so the form can distinguish failures',
		async (status) => {
			const response = await POST(
				event(
					{ operation: 'assign-team', courseId: 'course-id', teamId: 'team-id' },
					Response.json({ message: 'Backend detail' }, { status })
				) as never
			);
			expect(response.status).toBe(status);
			expect((await response.json()).message).toBe(
				status >= 500
					? 'El servidor no pudo completar la solicitud. Inténtalo nuevamente.'
					: 'Backend detail'
			);
		}
	);

	it('rejects unsupported operations before calling the backend', async () => {
		const input = event({ operation: 'delete-workspace' });
		expect((await POST(input as never)).status).toBe(400);
		expect(input.fetch).not.toHaveBeenCalled();
	});
});
