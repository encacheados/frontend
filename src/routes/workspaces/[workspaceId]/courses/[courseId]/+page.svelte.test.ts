import '../../../../../app.css';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import CourseEditorPage from './+page.svelte';
import { workspaceContextMock } from '#lib/mocks/workspace-context.ts';
import type {
	CourseDetails,
	CourseEvaluation,
	CourseModule,
	CourseQuestion
} from '#lib/types/course-editor.ts';
import type { AssignedCourse } from '#lib/types/collaborator-home.ts';

vi.mock('$app/forms', () => ({
	enhance: (node: HTMLFormElement) => {
		const handleSubmit = (event: SubmitEvent) => event.preventDefault();
		node.addEventListener('submit', handleSubmit);
		return { destroy: () => node.removeEventListener('submit', handleSubmit) };
	}
}));

afterEach(() => vi.restoreAllMocks());

const courseData = {
	workspaceId: 'workspace-demo',
	role: 'instructor' as const,
	workspaceContext: { ...structuredClone(workspaceContextMock), role: 'instructor' as const },
	course: {
		id: 'course-demo',
		name: 'Protección de datos',
		description: 'Curso sobre tratamiento seguro de datos.',
		status: 'draft' as const,
		updatedAt: '2026-11-22T12:00:00.000Z',
		readiness: {
			ready: false,
			missing: ['Agrega al menos un módulo.', 'Agrega al menos una pregunta.']
		}
	},
	evaluation: {
		courseId: 'course-demo',
		maxAttempts: 3,
		passingScore: 70
	},
	modules: [
		{
			id: 'module-demo',
			courseId: 'course-demo',
			name: 'Privacidad básica',
			position: 1,
			file: {
				name: 'privacidad.pdf',
				mimeType: 'application/pdf',
				size: 1024,
				url: '/files/privacidad.pdf',
				previewUrl: '/files/privacidad.pdf'
			}
		}
	],
	questions: [
		{
			id: 'question-demo',
			courseId: 'course-demo',
			prompt: '¿Qué dato debe protegerse?',
			position: 1,
			options: [
				{ id: 'option-1', content: 'Información personal', isCorrect: true },
				{ id: 'option-2', content: 'Publicidad', isCorrect: false }
			]
		}
	]
} satisfies {
	workspaceId: string;
	role: 'instructor';
	workspaceContext: typeof workspaceContextMock & { role: 'instructor' };
	course: CourseDetails;
	evaluation: CourseEvaluation;
	modules: CourseModule[];
	questions: CourseQuestion[];
};

async function renderEditor() {
	await render(CourseEditorPage, {
		form: null,
		data: structuredClone(courseData),
		params: { workspaceId: 'workspace-demo', courseId: 'course-demo' }
	});
}

describe('Course editor', () => {
	it('navigates between steps and toggles the preview without leaving edit mode stale', async () => {
		await renderEditor();

		const previous = page.getByRole('button', { name: 'Anterior', exact: true });
		await expect.element(previous).toBeDisabled();
		await expect.element(page.getByRole('heading', { name: 'Estado del curso' })).toBeVisible();

		await page.getByRole('button', { name: 'Vista previa', exact: true }).click();
		await expect.element(page.getByRole('button', { name: 'Editar', exact: true })).toBeVisible();
		await expect.element(page.getByText('En preparación', { exact: true })).toBeVisible();

		await page.getByRole('button', { name: '3. Módulos', exact: true }).click();
		await expect.element(page.getByRole('heading', { name: 'Módulos', exact: true })).toBeVisible();
		await expect
			.element(page.getByRole('heading', { name: 'Estado del curso' }))
			.not.toBeInTheDocument();
		await expect
			.element(page.getByRole('button', { name: 'Vista previa', exact: true }))
			.toBeVisible();

		await page.getByRole('button', { name: '4. Preguntas', exact: true }).click();
		await expect
			.element(page.getByRole('heading', { name: 'Preguntas', exact: true }))
			.toBeVisible();
		await expect
			.element(page.getByRole('button', { name: 'Siguiente', exact: true }))
			.toBeDisabled();

		await page.getByRole('button', { name: 'Anterior', exact: true }).click();
		await expect.element(page.getByRole('heading', { name: 'Módulos', exact: true })).toBeVisible();
		await page.getByRole('button', { name: 'Siguiente', exact: true }).click();
		await expect
			.element(page.getByRole('heading', { name: 'Preguntas', exact: true }))
			.toBeVisible();

		await page.getByRole('button', { name: 'Vista previa', exact: true }).click();
		await expect
			.element(page.getByText('¿Qué dato debe protegerse?', { exact: true }))
			.toBeVisible();
		await page.getByRole('button', { name: 'Editar', exact: true }).click();
		await expect
			.element(page.getByRole('heading', { name: 'Preguntas', exact: true }))
			.toBeVisible();
	});

	it('enables Save actions only after their own fields change', async () => {
		await renderEditor();

		await page.getByRole('button', { name: '2. Información y evaluación', exact: true }).click();
		const detailsSave = page.getByRole('button', { name: 'Guardar', exact: true }).nth(0);
		const evaluationSave = page.getByRole('button', { name: 'Guardar', exact: true }).nth(1);
		await expect.element(detailsSave).toBeDisabled();
		await expect.element(evaluationSave).toBeDisabled();

		await page.getByRole('textbox', { name: 'Nombre', exact: true }).fill('Protección avanzada');
		await expect.element(detailsSave).not.toBeDisabled();
		await expect.element(evaluationSave).toBeDisabled();

		await page
			.getByRole('spinbutton', { name: 'Puntaje mínimo de aprobación (%)', exact: true })
			.fill('80');
		await expect.element(detailsSave).not.toBeDisabled();
		await expect.element(evaluationSave).not.toBeDisabled();

		await page.getByRole('button', { name: '3. Módulos', exact: true }).click();
		const moduleSave = page.getByRole('button', { name: 'Guardar', exact: true }).nth(0);
		await expect.element(moduleSave).toBeDisabled();
		await page
			.getByRole('textbox', { name: 'Nombre del módulo', exact: true })
			.fill('Privacidad aplicada');
		await expect.element(moduleSave).not.toBeDisabled();

		await page.getByRole('button', { name: '4. Preguntas', exact: true }).click();
		const addQuestion = page.getByRole('button', { name: 'Agregar pregunta', exact: true });
		await expect.element(addQuestion).toBeDisabled();

		await page
			.getByRole('textbox', { name: 'Enunciado de la pregunta', exact: true })
			.fill('¿Cómo se minimizan los datos personales?');
		await page
			.getByRole('textbox', { name: 'Opción 1 (obligatoria)', exact: true })
			.fill('Recolectando solo lo necesario');
		await page
			.getByRole('textbox', { name: 'Opción 2 (obligatoria)', exact: true })
			.fill('Recolectando toda la información');
		await expect.element(addQuestion).not.toBeDisabled();

		await page.getByRole('button', { name: 'Marcar opción 2 como correcta', exact: true }).click();
		await expect
			.element(page.getByRole('button', { name: 'Marcar opción 2 como correcta', exact: true }))
			.toHaveAttribute('aria-pressed', 'true');
		await page.getByRole('button', { name: 'Agregar alternativa', exact: true }).click();
		await expect
			.element(page.getByRole('textbox', { name: 'Opción 3', exact: true }))
			.toBeVisible();
		await page.getByRole('button', { name: 'Quitar última', exact: true }).click();
		await expect
			.element(page.getByRole('textbox', { name: 'Opción 3', exact: true }))
			.not.toBeInTheDocument();
	});

	it('disables course editing Save actions after the course is published', async () => {
		await render(CourseEditorPage, {
			form: null,
			data: structuredClone({
				...courseData,
				course: {
					...courseData.course,
					status: 'published' as const
				}
			}),
			params: { workspaceId: 'workspace-demo', courseId: 'course-demo' }
		});

		await page.getByRole('button', { name: '2. Información y evaluación', exact: true }).click();
		await expect
			.element(
				page.getByRole('spinbutton', { name: 'Puntaje mínimo de aprobación (%)', exact: true })
			)
			.toBeDisabled();
		await expect
			.element(page.getByRole('button', { name: 'Guardar', exact: true }).nth(1))
			.toBeDisabled();

		await page.getByRole('button', { name: '3. Módulos', exact: true }).click();
		await expect
			.element(page.getByRole('textbox', { name: 'Nombre del módulo', exact: true }))
			.toBeDisabled();
		await expect
			.element(page.getByRole('button', { name: 'Guardar', exact: true }).nth(0))
			.toBeDisabled();
		await expect
			.element(page.getByRole('button', { name: 'Agregar módulo', exact: true }))
			.toBeDisabled();

		await page.getByRole('button', { name: '4. Preguntas', exact: true }).click();
		await expect
			.element(page.getByRole('textbox', { name: 'Enunciado de la pregunta', exact: true }))
			.toBeDisabled();
		await expect
			.element(page.getByRole('button', { name: 'Agregar pregunta', exact: true }))
			.toBeDisabled();
	});
});

describe('Course page role view', () => {
	it('renders the collaborator flow instead of the instructor editor', async () => {
		const assignment: AssignedCourse = {
			assignmentId: 'assignment-demo',
			courseId: 'course-demo',
			courseVersionId: 'version-demo',
			title: 'Protección de datos',
			status: 'in_progress',
			startedAt: '2026-11-22T12:00:00.000Z',
			completedAt: null,
			dueAt: null,
			progressPercentage: 0,
			accessState: 'active',
			canViewMaterials: true,
			canTakeEvaluation: true,
			completedOnTime: false
		};

		await render(CourseEditorPage, {
			form: null,
			data: {
				course: courseData.course,
				modules: structuredClone(courseData.modules),
				evaluation: courseData.evaluation,
				questions: structuredClone(courseData.questions),
				assignment,
				workspaceId: 'workspace-demo',
				role: 'collaborator',
				workspaceContext: {
					...structuredClone(workspaceContextMock),
					role: 'collaborator' as const
				},
				state: { currentModuleIndex: 0, attemptsLeft: 3 }
			},
			params: { workspaceId: 'workspace-demo', courseId: 'course-demo' }
		});

		await expect.element(page.getByRole('heading', { name: 'Protección de datos' })).toBeVisible();
		await expect
			.element(page.getByRole('heading', { name: 'Privacidad básica', exact: true }))
			.toBeVisible();
		await expect
			.element(page.getByRole('button', { name: 'Marcar como completado', exact: true }))
			.toBeVisible();
		await expect
			.element(page.getByRole('heading', { name: 'Estado del curso', exact: true }))
			.not.toBeInTheDocument();
	});
});
