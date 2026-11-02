import { fail, redirect, error } from '@sveltejs/kit';
import { API_URL } from '$app/env/private';

const TOKEN_TTL = 60 * 60 * 24 * 7;

export const actions = {
	default: async ({ request, fetch, cookies }) => {
		const form = await request.formData();
		const firstname = form.get('firstname');
		const lastname = form.get('lastname');
		const rut = form.get('rut');
		const email = form.get('email');
		const password = form.get('password');
		const passwordConfirmation = form.get('passwordConfirmation');
		const values = {
			firstname: typeof firstname === 'string' ? firstname : '',
			lastname: typeof lastname === 'string' ? lastname : '',
			rut: typeof rut === 'string' ? rut : '',
			email: typeof email === 'string' ? email : ''
		};

		if (
			![firstname, lastname, rut, email, password, passwordConfirmation].every(
				(value) => typeof value === 'string' && value.trim().length > 0
			)
		) {
			return fail(400, { missingField: true, ...values });
		}

		if (password !== passwordConfirmation) {
			return fail(400, { passwordMismatch: true, ...values });
		}

		const res = await fetch(`${API_URL}/api/auth/signup`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				name: `${values.firstname.trim()} ${values.lastname.trim()}`,
				rut,
				email,
				password: password
			})
		});

		if (!res.ok) {
			if (res.status === 400) return fail(400, { missingField: true, ...values });
			else if (res.status === 409) return fail(400, { alreadyRegistered: true, ...values });
			error(res.status, 'Failed to register');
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
