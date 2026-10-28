import { assignedCoursesMock, collaboratorHomeContextMock } from '#lib/mocks/collaborator-home.js';
import type { AssignedCourse, CollaboratorHomeContext } from '#lib/types/collaborator-home.js';

// Contexto de demostración hasta acordar la API de sesión y workspaces
export async function getCollaboratorHomeContext(
	workspaceId: string
): Promise<CollaboratorHomeContext | null> {
	if (workspaceId !== collaboratorHomeContextMock.workspace.id) return null;
	return structuredClone(collaboratorHomeContextMock);
}

export async function getAssignedCourses(workspaceId: string): Promise<AssignedCourse[]> {
	if (workspaceId !== collaboratorHomeContextMock.workspace.id) return [];

	return structuredClone(assignedCoursesMock);
}
