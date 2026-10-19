import type { LayoutLoad } from './$types';
import { getWorkspaceContext } from '#lib/services/workspace-context.js';

export const load: LayoutLoad = async () => {
	const workspaceContext = await getWorkspaceContext();

	return { workspaceContext };
};
