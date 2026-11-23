import '../../../../../app.css';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import CollaboratorCourseView from './CollaboratorCourseView.svelte';
import CourseEvaluationView from './CourseEvaluationView.svelte';
import type {
	CourseDetails,
	CourseEvaluation,
	CourseModule,
	CourseQuestion
} from '#lib/types/course-editor.ts';
import type { AssignedCourse } from '#lib/types/collaborator-home.ts';

vi.mock('$app/forms', () => ({
	enhance: (
		node: HTMLFormElement,
		submit: (() => (input: unknown) => Promise<void>) | undefined
	) => {
		const handleSubmit = async (event: SubmitEvent) => {
			event.preventDefault();
			if (!submit) return;
			const action = node.getAttribute('action') ?? '';
			const handleResult = submit();
			const moduleId = node.querySelector<HTMLInputElement>('input[name="moduleId"]')?.value;
			await handleResult({
				result: action.includes('submitEvaluation')
					? {
							type: 'success',
							status: 200,
							data: {
								section: 'evaluation',
								attemptNumber: 1,
								attemptsLeft: 2,
								score: 100,
								passed: true,
								passingScore: 60
							}
						}
					: action.includes('completeModule')
						? {
								type: 'success',
								status: 200,
								data: {
									section: 'module-complete',
									progressPercentage: moduleId === 'module-3' ? 100 : 50,
									courseCompleted: false,
									currentModuleIndex: moduleId === 'module-1' ? 1 : moduleId === 'module-2' ? 2 : 3
								}
							}
						: {
								type: 'success',
								status: 200,
								data: { section: 'module-open', success: true }
							},
				update: async () => {}
			});
		};
		node.addEventListener('submit', handleSubmit);
		return { destroy: () => node.removeEventListener('submit', handleSubmit) };
	}
}));

const course: CourseDetails = {
	id: 'course-1',
	name: 'Seguridad laboral',
	description: 'Curso obligatorio.',
	status: 'published',
	updatedAt: '2026-11-22T12:00:00Z',
	readiness: null
};

const modules: CourseModule[] = [
	{
		id: 'module-1',
		courseId: 'course-1',
		name: 'Introducción',
		position: 1,
		file: {
			name: 'introduccion.pdf',
			mimeType: 'application/pdf',
			size: 100,
			url: 'https://files.test/introduccion.pdf',
			previewUrl: 'https://files.test/introduccion.pdf'
		}
	},
	{
		id: 'module-2',
		courseId: 'course-1',
		name: 'Procedimientos',
		position: 2,
		file: {
			name: 'procedimientos.png',
			mimeType: 'image/png',
			size: 200,
			url: 'https://files.test/procedimientos.png',
			previewUrl: 'https://files.test/procedimientos.png'
		}
	},
	{
		id: 'module-3',
		courseId: 'course-1',
		name: 'Anexo',
		position: 3,
		file: {
			name: 'anexo.docx',
			mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
			size: 300,
			url: 'https://files.test/anexo.docx',
			previewUrl: 'https://files.test/anexo.docx'
		}
	}
];

const evaluation: CourseEvaluation = {
	courseId: 'course-1',
	maxAttempts: 3,
	passingScore: 60
};

const questions: CourseQuestion[] = [
	{
		id: 'question-1',
		courseId: 'course-1',
		prompt: '¿Cuál es el procedimiento correcto?',
		position: 1,
		options: [
			{ id: 'option-1', content: 'Seguir las normas', isCorrect: undefined },
			{ id: 'option-2', content: 'Ignorar las normas', isCorrect: undefined }
		]
	}
];

function assignment(overrides: Partial<AssignedCourse> = {}): AssignedCourse {
	return {
		assignmentId: 'assignment-1',
		courseId: 'course-1',
		courseVersionId: 'version-1',
		title: 'Seguridad laboral',
		status: 'in_progress',
		startedAt: '2026-11-22T12:00:00Z',
		completedAt: null,
		dueAt: null,
		progressPercentage: 0,
		accessState: 'active',
		canViewMaterials: true,
		canTakeEvaluation: true,
		completedOnTime: false,
		...overrides
	};
}

async function renderView(overrides: Partial<AssignedCourse> = {}) {
	await render(CollaboratorCourseView, {
		data: {
			course,
			modules: structuredClone(modules),
			assignment: assignment(overrides),
			evaluation: structuredClone(evaluation),
			questions: structuredClone(questions)
		}
	});
}

beforeEach(() => {
	vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
		const url = String(input);
		if (url.includes('completeModule'))
			return Response.json({
				type: 'success',
				status: 200,
				data: {
					section: 'module-complete',
					progressPercentage: 50,
					courseCompleted: false,
					currentModuleIndex: 1
				}
			});
		return Response.json({
			type: 'success',
			status: 200,
			data: { section: 'module-open', success: true }
		});
	});
});
afterEach(() => vi.restoreAllMocks());

describe('Collaborator course modules', () => {
	it('previews PDF and PNG modules and advances one module at a time', async () => {
		await renderView();

		await expect.element(page.getByRole('heading', { name: 'Seguridad laboral' })).toBeVisible();
		await expect.element(page.getByText('de 3 módulos', { exact: true })).toBeVisible();
		await expect
			.element(page.getByTitle('Vista previa de introduccion.pdf'))
			.toHaveAttribute('src', 'https://files.test/introduccion.pdf');
		await expect
			.element(page.getByRole('button', { name: 'Anterior', exact: true }))
			.toBeDisabled();

		await page.getByRole('button', { name: 'Marcar como completado', exact: true }).click();
		await page.getByRole('button', { name: 'Siguiente', exact: true }).click();
		await expect.element(page.getByText('de 3 módulos', { exact: true })).toBeVisible();
		await expect
			.element(page.getByRole('img', { name: 'procedimientos.png' }))
			.toHaveAttribute('src', 'https://files.test/procedimientos.png');

		await page.getByRole('button', { name: 'Anterior', exact: true }).click();
		await expect
			.element(page.getByRole('heading', { name: 'Introducción', exact: true }))
			.toBeVisible();
	});

	it('shows office files only as downloadable content', async () => {
		await renderView();
		await page.getByRole('button', { name: 'Marcar como completado', exact: true }).click();
		await page.getByRole('button', { name: 'Siguiente', exact: true }).click();
		await page.getByRole('button', { name: 'Marcar como completado', exact: true }).click();
		await page.getByRole('button', { name: 'Siguiente', exact: true }).click();

		await expect.element(page.getByRole('heading', { name: 'Anexo', exact: true })).toBeVisible();
		await expect.element(page.getByText('anexo.docx')).toBeVisible();
		await expect
			.element(page.getByRole('link', { name: 'Descargar archivo' }))
			.toHaveAttribute('href', 'https://files.test/anexo.docx');
	});

	it('allows overdue material review but disables module completion', async () => {
		await renderView({
			accessState: 'overdue_read_only',
			canViewMaterials: true,
			canTakeEvaluation: false
		});

		await expect
			.element(page.getByText(/El plazo venció. Puedes revisar el material/))
			.toBeVisible();
		await expect
			.element(page.getByRole('button', { name: 'Marcar como completado', exact: true }))
			.toBeDisabled();
	});

	it('offers evaluation only after every module is completed and submits answers', async () => {
		await renderView();
		await page.getByRole('button', { name: 'Marcar como completado', exact: true }).click();
		await page.getByRole('button', { name: 'Siguiente', exact: true }).click();
		await page.getByRole('button', { name: 'Marcar como completado', exact: true }).click();
		await page.getByRole('button', { name: 'Siguiente', exact: true }).click();

		await expect.element(page.getByRole('heading', { name: 'Anexo', exact: true })).toBeVisible();
		await page.getByRole('button', { name: 'Marcar como completado', exact: true }).click();
		await page.getByRole('button', { name: 'Ir a evaluación', exact: true }).click();

		await expect.element(page.getByText('Puntaje mínimo de aprobación')).toBeVisible();
		await expect.element(page.getByText('60%', { exact: true })).toBeVisible();
		await expect.element(page.getByText('Intentos disponibles')).toBeVisible();
		await page.getByRole('radio', { name: 'Seguir las normas', exact: true }).click();
		await page.getByRole('button', { name: 'Enviar evaluación', exact: true }).click();
		await expect.element(page.getByText('Puntaje obtenido')).toBeVisible();
		await expect.element(page.getByText('100%', { exact: true })).toBeVisible();
		await expect.element(page.getByText('Aprobaste la evaluación.', { exact: true })).toBeVisible();
	});

	it('explicitly reports when no attempts remain', async () => {
		await render(CourseEvaluationView, {
			evaluation: structuredClone(evaluation),
			questions: structuredClone(questions),
			assignment: assignment({
				status: 'in_progress',
				accessState: 'active',
				canTakeEvaluation: false
			}),
			attemptsLeft: 0,
			onback: () => {}
		});
		await expect.element(page.getByRole('alert')).toBeVisible();
		await expect
			.element(page.getByRole('button', { name: 'Enviar evaluación', exact: true }))
			.not.toBeInTheDocument();
	});
});
