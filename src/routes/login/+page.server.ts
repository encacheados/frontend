import { fail, redirect, error } from '@sveltejs/kit';
import { API_URL } from '$app/env/private';

const TOKEN_TTL = 60 * 60 * 24 * 7;

export const actions = {
	default: async ({ request, fetch, cookies }) => {
		const form = await request.formData();
		const email = form.get('email');
		const password = form.get('password');
		const res = await fetch(`${API_URL}/api/auth/login`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				email: email,
				password: password
			})
		});

		if (!res.ok) {
			if (res.status === 401) return fail(401, { email, invalidCredentials: true });
			error(res.status, 'Failed to login');
		}

		const { accessToken } = await res.json();
		cookies.set('session', accessToken, {
			path: '/',
			httpOnly: true,
			secure: true,
			sameSite: 'lax',
			maxAge: TOKEN_TTL
		});

		redirect(303, '/workspaces');
	}
};
