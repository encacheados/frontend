import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getCourseEditorData, publishCourse, saveCourse } from './course-editor';

const API_URL = 'https://api.test';

function jsonResponse(body: unknown, status = 200) {
	return new Response(JSON.stringify(body), {
		status,
		headers: { 'Content-Type': 'application/json' }
	});
}

describe('course editor service', () => {
	let fetchMock: ReturnType<typeof vi.fn<typeof globalThis.fetch>>;

	beforeEach(() => {
		fetchMock = vi.fn<typeof globalThis.fetch>();
	});

	it('loads every editor resource and orders modules and questions by position', async () => {
		fetchMock
			.mockResolvedValueOnce(jsonResponse({ id: 'course-id', name: 'Curso' }))
			.mockResolvedValueOnce(
				jsonResponse([
					{ id: 'second', position: 2 },
					{ id: 'first', position: 1 }
				])
			)
			.mockResolvedValueOnce(
				jsonResponse({ courseId: 'course-id', maxAttempts: null, passingScore: 60 })
			)
			.mockResolvedValueOnce(
				jsonResponse([
					{ id: 'second', position: 2 },
					{ id: 'first', position: 1 }
				])
			);

		const result = await getCourseEditorData(fetchMock, API_URL, 'course-id');

		expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
			'https://api.test/api/courses/course-id',
			'https://api.test/api/courses/course-id/modules',
			'https://api.test/api/courses/course-id/evaluation',
			'https://api.test/api/courses/course-id/questions'
		]);
		expect(result).toMatchObject({
			ok: true,
			data: {
				modules: [{ id: 'first' }, { id: 'second' }],
				questions: [{ id: 'first' }, { id: 'second' }]
			}
		});
	});

	it('returns the backend error when an editor resource cannot be loaded', async () => {
		fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'Curso no encontrado' }, 404));
		fetchMock.mockResolvedValue(jsonResponse([]));

		await expect(getCourseEditorData(fetchMock, API_URL, 'missing')).resolves.toMatchObject({
			ok: false,
			error: { status: 404, message: 'Curso no encontrado' }
		});
	});

	it('sends course changes as JSON and leaves authentication to handleFetch', async () => {
		fetchMock.mockResolvedValue(jsonResponse({}));

		await saveCourse(fetchMock, API_URL, 'course-id', {
			name: 'Nuevo nombre',
			passingScore: 70
		});

		expect(fetchMock).toHaveBeenCalledWith('https://api.test/api/courses/course-id', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ name: 'Nuevo nombre', passingScore: 70 })
		});
	});

	it('publishes with a bodyless POST request', async () => {
		fetchMock.mockResolvedValue(jsonResponse({ id: 'course-id', status: 'published' }));

		await publishCourse(fetchMock, API_URL, 'course-id');

		expect(fetchMock).toHaveBeenCalledWith('https://api.test/api/courses/course-id/publish', {
			method: 'POST'
		});
	});
});
