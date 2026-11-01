import { workspaceCoursesMock } from '#lib/mocks/course-management.ts';
import type {
	CreateCourseInput,
	CreateCourseResponse,
	WorkspaceCourse,
	WorkspaceCourseList
} from '#lib/types/course-management.ts';

type CreateCourseResult =
	| { status: 'created'; course: CreateCourseResponse }
	| { status: 'duplicate_title' }
	| { status: 'invalid_input'; message: string };

export async function getWorkspaceCourses(): Promise<WorkspaceCourseList> {
	const courses = structuredClone(workspaceCoursesMock).sort((a, b) =>
		a.title.localeCompare(b.title, 'es')
	);

	return { courses, total: courses.length };
}

export async function createWorkspaceCourse(
	input: CreateCourseInput,
	existingCourses: WorkspaceCourse[]
): Promise<CreateCourseResult> {
	const title = input.title.trim();

	if (!title) {
		return {
			status: 'invalid_input',
			message: 'Ingresa el título del curso.'
		};
	}

	const score = input.passingScore;
	const hasValidPrecision = Math.abs(score * 100 - Math.round(score * 100)) < 0.000001;

	if (!Number.isFinite(score) || score < 0 || score > 100 || !hasValidPrecision) {
		return {
			status: 'invalid_input',
			message: 'Ingresa un puntaje entre 0 y 100, con hasta dos decimales.'
		};
	}

	if (
		input.maxAttempts !== undefined &&
		(!Number.isInteger(input.maxAttempts) || input.maxAttempts < 1)
	) {
		return {
			status: 'invalid_input',
			message: 'El máximo de intentos debe ser un número entero mayor o igual a 1.'
		};
	}

	if (existingCourses.some((course) => course.title === title)) {
		return { status: 'duplicate_title' };
	}

	return {
		status: 'created',
		course: {
			id: crypto.randomUUID(),
			title
		}
	};
}
