import { API_URL } from '$app/env/private';
import { json } from '@sveltejs/kit';

export async function forwardCertificateDownload(
	fetch: typeof globalThis.fetch,
	path: string,
	init?: RequestInit
): Promise<Response> {
	try {
		const upstream = await fetch(`${API_URL.replace(/\/$/, '')}/api/${path}`, init);
		const headers = new Headers({ 'Cache-Control': 'no-store' });
		for (const name of ['Content-Type', 'Content-Disposition']) {
			const value = upstream.headers.get(name);
			if (value) headers.set(name, value);
		}
		return new Response(upstream.body, { status: upstream.status, headers });
	} catch {
		return json(
			{ message: 'No pudimos conectar con el servidor. Inténtalo nuevamente.' },
			{ status: 503, headers: { 'Cache-Control': 'no-store' } }
		);
	}
}
