import { postWorkspaceRequest } from './workspace-request.ts';
import type { CreateCourseInput, CreateCourseResponse } from '#lib/types/course-management.ts';
export async function createWorkspaceCourse(input: CreateCourseInput, endpoint: string) {
	const result = await postWorkspaceRequest<CreateCourseResponse>(endpoint, {
		operation: 'create-course',
		...input,
		title: input.title.trim()
	});
	if (!result.ok)
		return result.status === 409
			? { status: 'duplicate_title' as const }
			: { status: 'invalid_input' as const, message: result.message };
	return { status: 'created' as const, course: result.data };
}
