import { fail, redirect } from '@sveltejs/kit';
import { API_URL } from '$app/env/private';

const TOKEN_TTL = 60 * 60 * 24 * 7;

export const actions = {
	default: async ({ request, fetch, cookies }) => {
		const form = await request.formData();
		console.log(form);
		const res = await fetch(`${API_URL}/api/auth/login`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				email: form.get('email'),
				password: form.get('password')
			})
		});

		if (!res.ok) return fail(401, { invalidCredentials: true });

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
