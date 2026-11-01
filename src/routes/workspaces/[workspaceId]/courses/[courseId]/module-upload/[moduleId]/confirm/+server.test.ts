import { describe, expect, it, vi } from 'vitest';

vi.mock('$app/env/private', () => ({ API_URL: 'https://api.test' }));

import { POST } from './+server';

describe('module upload confirmation route', () => {
	it('confirms the direct upload through the backend', async () => {
		const fetchMock = vi.fn().mockResolvedValue(
			new Response(JSON.stringify({ name: 'intro.pdf', mimeType: 'application/pdf', size: 100 }), {
				headers: { 'Content-Type': 'application/json' }
			})
		);
		const event = {
			fetch: fetchMock,
			params: { workspaceId: 'workspace-id', courseId: 'course-id', moduleId: 'module-id' }
		} as never;

		const response = await POST(event);

		expect(fetchMock).toHaveBeenCalledWith(
			'https://api.test/api/courses/course-id/modules/module-id/file/confirm',
			{ method: 'POST' }
		);
		expect(await response.json()).toMatchObject({ name: 'intro.pdf' });
	});
});
