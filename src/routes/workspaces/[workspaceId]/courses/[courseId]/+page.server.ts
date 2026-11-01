import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	addCourseModule,
	addCourseQuestion,
	deleteCourseModule,
	deleteCourseQuestion,
	getCourseEditorData,
	saveCourse,
	updateCourseModule
} from '#lib/services/course-editor.js';

export const load: PageServerLoad = async ({ fetch, params, parent }) => {
	const { workspaceContext } = await parent();
	if (workspaceContext.role !== 'instructor')
		error(403, 'Solo los instructores pueden editar cursos.');

	const result = await getCourseEditorData(fetch, params.courseId);
	if (!result.ok) error(result.error.status, result.error.message);
	return { ...result.data, workspaceId: params.workspaceId };
};

export const actions: Actions = {
	saveDetails: async ({ request, fetch, params }) => {
		const form = await request.formData();
		const name = String(form.get('name') ?? '').trim();
		const description = String(form.get('description') ?? '').trim();
		if (!name) return fail(400, { section: 'details', message: 'El nombre es obligatorio.' });
		const result = await saveCourse(fetch, params.courseId, { name, description });
		if (!result.ok)
			return fail(result.error.status, { section: 'details', message: result.error.message });
		return { section: 'details', success: 'Información del curso guardada.' };
	},
	saveEvaluation: async ({ request, fetch, params }) => {
		const form = await request.formData();
		const maxAttempts = Number(form.get('maxAttempts'));
		const passingScore = Number(form.get('passingScore'));
		if (
			!Number.isInteger(maxAttempts) ||
			maxAttempts < 1 ||
			!Number.isFinite(passingScore) ||
			passingScore < 0 ||
			passingScore > 100
		) {
			return fail(400, {
				section: 'evaluation',
				message: 'Revisa los intentos y el puntaje mínimo.'
			});
		}
		const result = await saveCourse(fetch, params.courseId, { maxAttempts, passingScore });
		if (!result.ok)
			return fail(result.error.status, { section: 'evaluation', message: result.error.message });
		return { section: 'evaluation', success: 'Evaluación guardada.' };
	},
	addModule: async ({ request, fetch, params }) => {
		const form = await request.formData();
		const name = String(form.get('name') ?? '').trim();
		const file = form.get('file');
		if (!name || !(file instanceof File) || file.size === 0) {
			return fail(400, {
				section: 'module-add',
				message: 'Ingresa un nombre y selecciona un archivo.'
			});
		}
		const body = new FormData();
		body.set('name', name);
		body.set('file', file, file.name);
		const result = await addCourseModule(fetch, params.courseId, body);
		if (!result.ok)
			return fail(result.error.status, { section: 'module-add', message: result.error.message });
		return { section: 'module-add', success: 'Módulo agregado.' };
	},
	updateModule: async ({ request, fetch, params }) => {
		const form = await request.formData();
		const moduleId = String(form.get('moduleId') ?? '');
		const name = String(form.get('name') ?? '').trim();
		if (!moduleId || !name)
			return fail(400, { section: `module-${moduleId}`, message: 'El nombre es obligatorio.' });
		const result = await updateCourseModule(fetch, params.courseId, moduleId, { name });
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
		const result = await deleteCourseModule(fetch, params.courseId, moduleId);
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
		const options = [0, 1, 2, 3]
			.map((index) => ({
				index,
				content: String(form.get(`option-${index}`) ?? '').trim()
			}))
			.filter((option) => option.content)
			.map(({ index, content }) => ({
				content,
				isCorrect: String(form.get('correctOption')) === String(index)
			}));
		if (!prompt || options.length < 2 || !options.some((option) => option.isCorrect)) {
			return fail(400, {
				section: 'question-add',
				message: 'Ingresa la pregunta, al menos dos opciones y marca la respuesta correcta.'
			});
		}
		const result = await addCourseQuestion(fetch, params.courseId, { prompt, options });
		if (!result.ok)
			return fail(result.error.status, { section: 'question-add', message: result.error.message });
		return { section: 'question-add', success: 'Pregunta agregada.' };
	},
	deleteQuestion: async ({ request, fetch, params }) => {
		const form = await request.formData();
		const questionId = String(form.get('questionId') ?? '');
		if (!questionId)
			return fail(400, { section: 'question-delete', message: 'No se encontró la pregunta.' });
		const result = await deleteCourseQuestion(fetch, params.courseId, questionId);
		if (!result.ok)
			return fail(result.error.status, {
				section: `question-${questionId}`,
				message: result.error.message
			});
		return { section: `question-${questionId}`, success: 'Pregunta eliminada.' };
	}
};
