import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	addCourseQuestion,
	deleteCourseModule,
	deleteCourseQuestion,
	getCourseEditorData,
	saveCourse,
	updateCourseModule,
	publishCourse
} from '#lib/services/course-editor.ts';
import {
	getCollaboratorCourseData,
	getCollaboratorCourseState,
	openCourseModule,
	completeCourseModule,
	submitCourseEvaluation
} from '#lib/services/collaborator-course.ts';
import { API_URL } from '$app/env/private';

export const load: PageServerLoad = async ({ fetch, params, parent }) => {
	const { workspaceContext } = await parent();
	if (workspaceContext.role === 'instructor') {
		const result = await getCourseEditorData(fetch, API_URL, params.courseId);
		if (!result.ok) error(result.error.status, result.error.message);
		return { ...result.data, workspaceId: params.workspaceId, role: 'instructor' as const };
	}

	const result = await getCollaboratorCourseData(fetch, API_URL, params.courseId);
	if (!result.ok) error(result.error.status, result.error.message);
	return { ...result.data, workspaceId: params.workspaceId, role: 'collaborator' as const };
};

export const actions: Actions = {
	openModule: async ({ request, fetch, params }) => {
		const form = await request.formData();
		const moduleId = String(form.get('moduleId') ?? '');
		if (!moduleId)
			return fail(400, { section: 'module-open', message: 'No se encontró el módulo.' });
		const result = await openCourseModule(fetch, API_URL, params.courseId, moduleId);
		if (!result.ok)
			return fail(result.error.status, {
				section: 'module-open',
				message: result.error.message
			});
		return { section: 'module-open', success: true };
	},
	completeModule: async ({ request, fetch, params }) => {
		const form = await request.formData();
		const moduleId = String(form.get('moduleId') ?? '');
		if (!moduleId)
			return fail(400, { section: 'module-complete', message: 'No se encontró el módulo.' });
		const result = await completeCourseModule(fetch, API_URL, params.courseId, moduleId);
		if (!result.ok)
			return fail(result.error.status, {
				section: 'module-complete',
				message: result.error.message
			});
		const state = await getCollaboratorCourseState(fetch, API_URL, params.courseId);
		if (!state.ok)
			return fail(state.error.status, {
				section: 'module-complete',
				message: state.error.message
			});
		return {
			section: 'module-complete',
			progressPercentage: result.data.progressPercentage,
			courseCompleted: result.data.courseCompleted,
			currentModuleIndex: state.data.currentModuleIndex
		};
	},
	submitEvaluation: async ({ request, fetch, params }) => {
		const form = await request.formData();
		const rawAnswers = String(form.get('answers') ?? '');
		let answers;
		try {
			answers = JSON.parse(rawAnswers);
		} catch {
			return fail(400, { section: 'evaluation', message: 'Respuestas inválidas.' });
		}
		if (!Array.isArray(answers) || answers.length === 0)
			return fail(400, {
				section: 'evaluation',
				message: 'Debes responder todas las preguntas.'
			});
		const result = await submitCourseEvaluation(fetch, API_URL, params.courseId, answers);
		if (!result.ok)
			return fail(result.error.status, {
				section: 'evaluation',
				message: result.error.message
			});
		const state = await getCollaboratorCourseState(fetch, API_URL, params.courseId);
		return {
			section: 'evaluation',
			...result.data,
			attemptsLeft: state.ok ? state.data.attemptsLeft : result.data.attemptsLeft
		};
	},
	saveDetails: async ({ request, fetch, params }) => {
		const form = await request.formData();
		const name = String(form.get('name') ?? '').trim();
		const description = String(form.get('description') ?? '').trim();
		if (!name) return fail(400, { section: 'details', message: 'El nombre es obligatorio.' });
		if (description.length > 2000)
			return fail(400, {
				section: 'details',
				message: 'La descripción no puede superar 2000 caracteres.'
			});
		const result = await saveCourse(fetch, API_URL, params.courseId, {
			name,
			description: description || null
		});
		if (!result.ok)
			return fail(result.error.status, { section: 'details', message: result.error.message });
		return { section: 'details', success: 'Información del curso guardada.' };
	},
	saveEvaluation: async ({ request, fetch, params }) => {
		const form = await request.formData();
		const rawMaxAttempts = String(form.get('maxAttempts') ?? '').trim();
		const maxAttempts = rawMaxAttempts === '' ? null : Number(rawMaxAttempts);
		const passingScore = Number(form.get('passingScore'));

		if (
			(maxAttempts !== null && (!Number.isInteger(maxAttempts) || maxAttempts < 1)) ||
			!Number.isFinite(passingScore) ||
			passingScore < 0 ||
			passingScore > 100
		) {
			return fail(400, {
				section: 'evaluation',
				message: 'Revisa los intentos y el puntaje mínimo.'
			});
		}
		const result = await saveCourse(fetch, API_URL, params.courseId, { maxAttempts, passingScore });
		if (!result.ok)
			return fail(result.error.status, { section: 'evaluation', message: result.error.message });
		return { section: 'evaluation', success: 'Evaluación guardada.' };
	},
	updateModule: async ({ request, fetch, params }) => {
		const form = await request.formData();
		const moduleId = String(form.get('moduleId') ?? '');
		const name = String(form.get('name') ?? '').trim();
		if (!moduleId || !name)
			return fail(400, { section: `module-${moduleId}`, message: 'El nombre es obligatorio.' });
		if (name.length > 200)
			return fail(400, {
				section: `module-${moduleId}`,
				message: 'El nombre no puede superar 200 caracteres.'
			});
		const result = await updateCourseModule(fetch, API_URL, params.courseId, moduleId, { name });
		if (!result.ok)
			return fail(result.error.status, {
				section: `module-${moduleId}`,
				message: result.error.message
			});
		return { section: `module-${moduleId}`, success: 'Módulo guardado.' };
	},
	deleteModule: async ({ request, fetch, params }) => {
		const form = await request.formData();
		const moduleId = String(form.get('moduleId') ?? '');
		if (!moduleId)
			return fail(400, { section: 'module-delete', message: 'No se encontró el módulo.' });
		const result = await deleteCourseModule(fetch, API_URL, params.courseId, moduleId);
		if (!result.ok)
			return fail(result.error.status, {
				section: `module-${moduleId}`,
				message: result.error.message
			});
		return { section: `module-${moduleId}`, success: 'Módulo eliminado.' };
	},
	addQuestion: async ({ request, fetch, params }) => {
		const form = await request.formData();
		const prompt = String(form.get('prompt') ?? '').trim();
		const options = Array.from({ length: 10 }, (_, index) => index)
			.map((index) => ({
				index,
				content: String(form.get(`option-${index}`) ?? '').trim()
			}))
			.filter((option) => option.content)
			.map(({ index, content }) => ({
				content,
				isCorrect: String(form.get('correctOption')) === String(index)
			}));
		if (
			!prompt ||
			prompt.length > 1000 ||
			options.length < 2 ||
			options.length > 10 ||
			options.some((option) => option.content.length > 500) ||
			options.filter((option) => option.isCorrect).length !== 1
		) {
			return fail(400, {
				section: 'question-add',
				message: 'Ingresa la pregunta, al menos dos opciones y marca la respuesta correcta.'
			});
		}
		const result = await addCourseQuestion(fetch, API_URL, params.courseId, { prompt, options });
		if (!result.ok)
			return fail(result.error.status, { section: 'question-add', message: result.error.message });
		return { section: 'question-add', success: 'Pregunta agregada.' };
	},
	deleteQuestion: async ({ request, fetch, params }) => {
		const form = await request.formData();
		const questionId = String(form.get('questionId') ?? '');
		if (!questionId)
			return fail(400, { section: 'question-delete', message: 'No se encontró la pregunta.' });
		const result = await deleteCourseQuestion(fetch, API_URL, params.courseId, questionId);
		if (!result.ok)
			return fail(result.error.status, {
				section: `question-${questionId}`,
				message: result.error.message
			});
		return { section: `question-${questionId}`, success: 'Pregunta eliminada.' };
	},
	publish: async ({ fetch, params }) => {
		const result = await publishCourse(fetch, API_URL, params.courseId);

		if (!result.ok) {
			return fail(result.error.status, {
				section: 'publish',
				message: result.error.message
			});
		}

		return {
			section: 'publish',
			success: 'El curso fue asignado.'
		};
	}
};
