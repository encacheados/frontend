import type { Handle, HandleFetch } from '@sveltejs/kit/hooks';
import { API_URL } from '$app/env/private';

export const handleFetch: HandleFetch = async ({ event, request, fetch }) => {
	if (request.url.startsWith(API_URL)) {
		const token = event.cookies.get('session');
		if (token) request.headers.set('Authorization', `Bearer ${token}`);

		const workspaceId = event.params.workspaceId;
		if (workspaceId) request.headers.set('X-Workspace-Id', workspaceId);
	}
	return fetch(request);
};