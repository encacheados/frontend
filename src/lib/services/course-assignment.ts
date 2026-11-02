import { postWorkspaceRequest } from './workspace-request.ts';
import type {
	AssignInstructorInput,
	AssignInstructorResponse,
	AssignCourseToTeamInput,
	AssignCourseToTeamResponse
} from '#lib/types/course-assignment.ts';
export async function assignCourseInstructor(
	courseId: string,
	input: AssignInstructorInput,
	endpoint: string
) {
	const result = await postWorkspaceRequest<AssignInstructorResponse>(endpoint, {
		operation: 'assign-instructor',
		courseId,
		...input
	});
	if (!result.ok) return { status: 'error' as const, message: result.message };
	return { status: 'assigned' as const, assignment: result.data };
}
export async function assignCourseToTeam(input: AssignCourseToTeamInput, endpoint: string) {
	const result = await postWorkspaceRequest<AssignCourseToTeamResponse>(endpoint, {
		operation: 'assign-team',
		...input
	});
	if (!result.ok) return { status: 'error' as const, message: result.message };
	return { status: 'assigned' as const, assignment: result.data };
}
