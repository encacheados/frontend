import type { HandleFetch } from '@sveltejs/kit/hooks';
import { API_URL } from '$app/env/private';

export const handleFetch: HandleFetch = async ({ event, request, fetch }) => {
	if (request.url.startsWith(API_URL)) {
		const token = event.cookies.get('session');
		if (token) request.headers.set('Authorization', `Bearer ${token}`);
	}
	return fetch(request);
};
