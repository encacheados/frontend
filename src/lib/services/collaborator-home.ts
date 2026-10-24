import { collaboratorHomeContextMock } from '#lib/mocks/collaborator-home.js';
import type { CollaboratorHomeContext } from '#lib/types/collaborator-home.js';

// Contexto de demostración hasta acordar la API de sesión y workspaces (T-25).
export async function getCollaboratorHomeContext(
	workspaceId: string
): Promise<CollaboratorHomeContext | null> {
	if (workspaceId !== collaboratorHomeContextMock.workspace.id) return null;
	return structuredClone(collaboratorHomeContextMock);
}
