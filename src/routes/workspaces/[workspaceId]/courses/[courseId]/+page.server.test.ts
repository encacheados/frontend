import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('$app/env/private', () => ({ API_URL: 'https://api.test' }));

const service = vi.hoisted(() => ({
	getCourseEditorData: vi.fn(),
	getCollaboratorCourseData: vi.fn(),
	publishCourse: vi.fn(),
	saveCourse: vi.fn(),
	updateCourseModule: vi.fn(),
	deleteCourseModule: vi.fn(),
	addCourseQuestion: vi.fn(),
	deleteCourseQuestion: vi.fn(),
	openCourseModule: vi.fn(),
	completeCourseModule: vi.fn(),
	getCollaboratorCourseState: vi.fn(),
	submitCourseEvaluation: vi.fn()
}));

vi.mock('#lib/services/course-editor.ts', () => service);
vi.mock('#lib/services/collaborator-course.ts', () => ({
	getCollaboratorCourseData: service.getCollaboratorCourseData,
	openCourseModule: service.openCourseModule,
	completeCourseModule: service.completeCourseModule,
	getCollaboratorCourseState: service.getCollaboratorCourseState,
	submitCourseEvaluation: service.submitCourseEvaluation
}));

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
			workspaceId: 'workspace-id',
			role: 'instructor'
		});
	});

	it('loads the collaborator course view', async () => {
		const collaboratorData = {
			course: { id: 'course-id', status: 'published' },
			modules: [],
			assignment: null
		};
		service.getCollaboratorCourseData.mockResolvedValue({
			ok: true,
			data: collaboratorData
		});

		await expect(load(makeLoadEvent('collaborator'))).resolves.toEqual({
			...collaboratorData,
			workspaceId: 'workspace-id',
			role: 'collaborator'
		});
		expect(service.getCourseEditorData).not.toHaveBeenCalled();
	});

	it('calls the publish endpoint from the publish action', async () => {
		service.publishCourse.mockResolvedValue({ ok: true });

		await expect(actions.publish(makeActionEvent())).resolves.toEqual({
			section: 'publish',
			success: 'El curso fue asignado.'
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

	it('opens a module through the page server action', async () => {
		service.openCourseModule.mockResolvedValue({ ok: true });
		const form = new FormData();
		form.set('moduleId', 'module-id');

		await expect(
			actions.openModule({
				request: new Request('http://test/course', { method: 'POST', body: form }),
				fetch: vi.fn(),
				params: { courseId: 'course-id' }
			} as never)
		).resolves.toEqual({ section: 'module-open', success: true });
		expect(service.openCourseModule).toHaveBeenCalledWith(
			expect.any(Function),
			'https://api.test',
			'course-id',
			'module-id'
		);
	});

	it('completes a module through the page server action', async () => {
		service.completeCourseModule.mockResolvedValue({
			ok: true,
			data: { progressPercentage: 50, courseCompleted: false }
		});
		service.getCollaboratorCourseState.mockResolvedValue({
			ok: true,
			data: { currentModuleIndex: 1, attemptsLeft: 3 }
		});
		const form = new FormData();
		form.set('moduleId', 'module-id');

		await expect(
			actions.completeModule({
				request: new Request('http://test/course', { method: 'POST', body: form }),
				fetch: vi.fn(),
				params: { courseId: 'course-id' }
			} as never)
		).resolves.toEqual({
			section: 'module-complete',
			progressPercentage: 50,
			courseCompleted: false,
			currentModuleIndex: 1
		});
	});

	it('submits evaluation answers through the page server action', async () => {
		service.submitCourseEvaluation.mockResolvedValue({
			ok: true,
			data: {
				attemptNumber: 1,
				attemptsLeft: 2,
				score: 66.67,
				passed: false,
				passingScore: 60
			}
		});
		service.getCollaboratorCourseState.mockResolvedValue({
			ok: true,
			data: { currentModuleIndex: 2, attemptsLeft: 2 }
		});
		const form = new FormData();
		form.set('answers', JSON.stringify([{ questionId: 'question-id', optionId: 'option-id' }]));

		await expect(
			actions.submitEvaluation({
				request: new Request('http://test/course', { method: 'POST', body: form }),
				fetch: vi.fn(),
				params: { courseId: 'course-id' }
			} as never)
		).resolves.toEqual({
			section: 'evaluation',
			attemptNumber: 1,
			attemptsLeft: 2,
			score: 66.67,
			passed: false,
			passingScore: 60
		});
		expect(service.submitCourseEvaluation).toHaveBeenCalledWith(
			expect.any(Function),
			'https://api.test',
			'course-id',
			[{ questionId: 'question-id', optionId: 'option-id' }]
		);
	});
});
