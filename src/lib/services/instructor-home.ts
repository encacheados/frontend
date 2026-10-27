import { instructorHomeMock } from '#lib/mocks/instructor-home.js';
import type { InstructorHomeData } from '#lib/types/instructor-home.js';

export async function getInstructorHome(
	workspaceId: string
): Promise<InstructorHomeData | null> {
	if (workspaceId !== instructorHomeMock.workspace.id) return null;

	return structuredClone(instructorHomeMock);
}