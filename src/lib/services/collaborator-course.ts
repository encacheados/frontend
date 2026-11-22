import type { CourseDetails, CourseModule } from '#lib/types/course-editor.ts';
import type { AssignedCourse } from '#lib/types/collaborator-home.ts';

export async function getCollaboratorCourseData(
	fetch: typeof globalThis.fetch,
	apiUrl: string,
	courseId: string
) {
	const coursePath = `${apiUrl}/api/courses/${encodeURIComponent(courseId)}`;
	const responses = await Promise.all([
		fetch(coursePath),
		fetch(`${coursePath}/modules`),
		fetch(`${apiUrl}/api/me/assignments`)
	]);
	const failed = responses.find((response) => !response.ok);
	if (failed)
		return {
			ok: false as const,
			error: { status: failed.status, message: await errorMessage(failed) }
		};

	const [course, modules, assignments] = await Promise.all(
		responses.map((response) => response.json())
	);
	const assignment =
		((assignments as AssignedCourse[]) ?? []).find(
			(candidate) => candidate.courseId === courseId
		) ?? null;
	if (!assignment || !assignment.canViewMaterials)
		return {
			ok: false as const,
			error: { status: 403, message: 'Ya no tienes acceso a este curso.' }
		};
	return {
		ok: true as const,
		data: {
			course: course as CourseDetails,
			modules: (modules as CourseModule[]).sort((a, b) => a.position - b.position),
			assignment
		}
	};
}

export async function openCourseModule(
	fetch: typeof globalThis.fetch,
	apiUrl: string,
	courseId: string,
	moduleId: string
) {
	const response = await fetch(
		`${apiUrl}/api/me/courses/${encodeURIComponent(courseId)}/modules/${encodeURIComponent(moduleId)}/open`,
		{ method: 'POST' }
	);
	if (!response.ok)
		return {
			ok: false as const,
			error: { status: response.status, message: await errorMessage(response) }
		};
	return { ok: true as const };
}

export async function completeCourseModule(
	fetch: typeof globalThis.fetch,
	apiUrl: string,
	courseId: string,
	moduleId: string
) {
	const response = await fetch(
		`${apiUrl}/api/me/courses/${encodeURIComponent(courseId)}/modules/${encodeURIComponent(moduleId)}/complete`,
		{ method: 'POST' }
	);
	if (!response.ok)
		return {
			ok: false as const,
			error: { status: response.status, message: await errorMessage(response) }
		};
	return {
		ok: true as const,
		data: (await response.json()) as { progressPercentage: number; courseCompleted: boolean }
	};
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
