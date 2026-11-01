import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('$app/env/private', () => ({ API_URL: 'https://api.test' }));

const service = vi.hoisted(() => ({
	getCourseEditorData: vi.fn(),
	publishCourse: vi.fn(),
	saveCourse: vi.fn(),
	updateCourseModule: vi.fn(),
	deleteCourseModule: vi.fn(),
	addCourseQuestion: vi.fn(),
	deleteCourseQuestion: vi.fn()
}));

vi.mock('#lib/services/course-editor.ts', () => service);

import { actions, load } from './+page.server';

function makeLoadEvent(role: string) {
	return {
		fetch: vi.fn(),
		params: { workspaceId: 'workspace-id', courseId: 'course-id' },
		parent: vi.fn().mockResolvedValue({ workspaceContext: { role } })
	} as never;
}

function makeActionEvent() {
	return {
		fetch: vi.fn(),
		params: { workspaceId: 'workspace-id', courseId: 'course-id' }
	} as never;
}

describe('course editor page', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('loads the editor data for the assigned instructor', async () => {
		const editorData = {
			course: { id: 'course-id', status: 'draft' },
			modules: [],
			evaluation: { courseId: 'course-id', maxAttempts: null, passingScore: 60 },
			questions: []
		};
		service.getCourseEditorData.mockResolvedValue({ ok: true, data: editorData });

		await expect(load(makeLoadEvent('instructor'))).resolves.toEqual({
			...editorData,
			workspaceId: 'workspace-id'
		});
	});

	it('denies the editor to non-instructors before calling the backend', async () => {
		await expect(load(makeLoadEvent('collaborator'))).rejects.toMatchObject({ status: 403 });
		expect(service.getCourseEditorData).not.toHaveBeenCalled();
	});

	it('calls the publish endpoint from the publish action', async () => {
		service.publishCourse.mockResolvedValue({ ok: true });

		await expect(actions.publish(makeActionEvent())).resolves.toEqual({
			section: 'publish',
			success: 'El curso quedó listo para asignar.'
		});
		expect(service.publishCourse).toHaveBeenCalledWith(
			expect.any(Function),
			'https://api.test',
			'course-id'
		);
	});

	it('returns readiness errors from publishing in the publish section', async () => {
		service.publishCourse.mockResolvedValue({
			ok: false,
			error: { status: 422, message: 'Falta una pregunta' }
		});

		const result = await actions.publish(makeActionEvent());

		expect(result).toMatchObject({
			status: 422,
			data: { section: 'publish', message: 'Falta una pregunta' }
		});
	});
});
