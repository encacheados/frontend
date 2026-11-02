import type {
	CourseDetails,
	CourseEvaluation,
	CourseModule,
	CourseQuestion
} from '#lib/types/course-editor.ts';

function coursePath(apiUrl: string, courseId: string) {
	return `${apiUrl}/api/courses/${encodeURIComponent(courseId)}`;
}

export async function getCourseEditorData(
	fetch: typeof globalThis.fetch,
	apiUrl: string,
	courseId: string
) {
	const path = coursePath(apiUrl, courseId);
	const responses = await Promise.all([
		fetch(path),
		fetch(`${path}/modules`),
		fetch(`${path}/evaluation`),
		fetch(`${path}/questions`)
	]);
	const failed = responses.find((response) => !response.ok);
	if (failed)
		return {
			ok: false as const,
			error: { status: failed.status, message: await errorMessage(failed) }
		};

	const [course, modules, evaluation, questions] = await Promise.all(
		responses.map((response) => response.json())
	);
	return {
		ok: true as const,
		data: {
			course: course as CourseDetails,
			modules: (modules as CourseModule[]).sort((a, b) => a.position - b.position),
			evaluation: evaluation as CourseEvaluation,
			questions: (questions as CourseQuestion[]).sort((a, b) => a.position - b.position)
		}
	};
}

export async function saveCourse(
	fetch: typeof globalThis.fetch,
	apiUrl: string,
	courseId: string,
	body: Record<string, string | number | null>
) {
	return send(fetch, coursePath(apiUrl, courseId), 'PATCH', body);
}

export async function updateCourseModule(
	fetch: typeof globalThis.fetch,
	apiUrl: string,
	courseId: string,
	moduleId: string,
	body: Record<string, string>
) {
	return send(
		fetch,
		`${coursePath(apiUrl, courseId)}/modules/${encodeURIComponent(moduleId)}`,
		'PATCH',
		body
	);
}

export async function deleteCourseModule(
	fetch: typeof globalThis.fetch,
	apiUrl: string,
	courseId: string,
	moduleId: string
) {
	return send(
		fetch,
		`${coursePath(apiUrl, courseId)}/modules/${encodeURIComponent(moduleId)}`,
		'DELETE'
	);
}

export async function addCourseQuestion(
	fetch: typeof globalThis.fetch,
	apiUrl: string,
	courseId: string,
	body: { prompt: string; options: Array<{ content: string; isCorrect: boolean }> }
) {
	return send(fetch, `${coursePath(apiUrl, courseId)}/questions`, 'POST', body);
}

export async function deleteCourseQuestion(
	fetch: typeof globalThis.fetch,
	apiUrl: string,
	courseId: string,
	questionId: string
) {
	return send(
		fetch,
		`${coursePath(apiUrl, courseId)}/questions/${encodeURIComponent(questionId)}`,
		'DELETE'
	);
}

export async function publishCourse(
	fetch: typeof globalThis.fetch,
	apiUrl: string,
	courseId: string
) {
	return send(fetch, `${coursePath(apiUrl, courseId)}/publish`, 'POST');
}

async function send(
	fetch: typeof globalThis.fetch,
	url: string,
	method: string,
	body?: Record<string, unknown> | FormData
) {
	const isFormData = body instanceof FormData;
	const response = await fetch(url, {
		method,
		...(body === undefined
			? {}
			: isFormData
				? { body }
				: { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
	});
	if (!response.ok) {
		return {
			ok: false as const,
			error: { status: response.status, message: await errorMessage(response) }
		};
	}
	return { ok: true as const };
}

async function errorMessage(response: Response) {
	try {
		const body = (await response.json()) as { message?: string | string[] };
		return Array.isArray(body.message)
			? body.message.join(', ')
			: (body.message ?? response.statusText);
	} catch {
		return response.statusText || 'No se pudo completar la solicitud.';
	}
}
