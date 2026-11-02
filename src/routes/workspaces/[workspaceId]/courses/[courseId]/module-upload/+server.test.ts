import { describe, expect, it, vi } from 'vitest';

vi.mock('$app/env/private', () => ({ API_URL: 'https://api.test' }));

import { POST } from './+server';

function jsonResponse(body: unknown, status = 200) {
	return new Response(JSON.stringify(body), {
		status,
		headers: { 'Content-Type': 'application/json' }
	});
}

function makeEvent(body: unknown, fetchMock: ReturnType<typeof vi.fn>) {
	return {
		request: new Request('http://localhost/module-upload', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(body)
		}),
		fetch: fetchMock,
		params: { workspaceId: 'workspace-id', courseId: 'course-id' }
	} as never;
}

describe('module upload preparation route', () => {
	it('creates a module as JSON, then requests its signed upload URL', async () => {
		const fetchMock = vi
			.fn()
			.mockResolvedValueOnce(jsonResponse({ id: 'module-id', courseId: 'course-id', file: null }))
			.mockResolvedValueOnce(
				jsonResponse({
					upload: {
						url: 'https://storage.test/upload',
						method: 'PUT',
						headers: { 'Content-Type': 'application/pdf' }
					}
				})
			);

		const response = await POST(
			makeEvent(
				{
					name: 'Introducción',
					fileName: 'intro.pdf',
					mimeType: 'application/pdf',
					sizeBytes: 100
				},
				fetchMock
			)
		);

		expect(fetchMock).toHaveBeenNthCalledWith(1, 'https://api.test/api/courses/course-id/modules', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ name: 'Introducción' })
		});
		expect(fetchMock).toHaveBeenNthCalledWith(
			2,
			'https://api.test/api/courses/course-id/modules/module-id/file',
			expect.objectContaining({
				method: 'POST',
				body: JSON.stringify({
					fileName: 'intro.pdf',
					mimeType: 'application/pdf',
					sizeBytes: 100
				})
			})
		);
		expect(await response.json()).toMatchObject({ moduleId: 'module-id' });
	});

	it('requests a new signed URL for an existing module without creating it again', async () => {
		const fetchMock = vi
			.fn()
			.mockResolvedValue(jsonResponse({ upload: { url: 'https://storage.test/upload' } }));

		await POST(
			makeEvent(
				{
					moduleId: 'module-id',
					fileName: 'replacement.pdf',
					mimeType: 'application/pdf',
					sizeBytes: 200
				},
				fetchMock
			)
		);

		expect(fetchMock).toHaveBeenCalledTimes(1);
		expect(fetchMock.mock.calls[0][0]).toBe(
			'https://api.test/api/courses/course-id/modules/module-id/file'
		);
	});
});
