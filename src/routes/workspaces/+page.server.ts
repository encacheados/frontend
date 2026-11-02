import type { PageServerLoad } from './$types';
import type { Workspace } from '#lib/types/workspace.ts';
import { error } from '@sveltejs/kit';
import { API_URL } from '$app/env/private';

export const load: PageServerLoad = async ({ fetch }) => {
	const res = await fetch(`${API_URL}/api/me/workspaces`);
	if (!res.ok) error(res.status, 'Failed to load workspaces');
	const workspaces: Workspace[] = await res.json();
	return { workspaces };
};
