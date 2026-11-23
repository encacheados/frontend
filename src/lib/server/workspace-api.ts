import { API_URL } from '$app/env/private';
import { error, json } from '@sveltejs/kit';

export class WorkspaceApiError extends Error {
	constructor(
		public status: number,
		message: string
	) {
		super(message);
	}
}

export async function requestWorkspaceApi<T>(
	fetch: typeof globalThis.fetch,
	path: string,
	init?: RequestInit
): Promise<T> {
	let response: Response;
	try {
		response = await fetch(`${API_URL.replace(/\/$/, '')}/api/${path}`, init);
	} catch {
		throw new WorkspaceApiError(503, 'No pudimos conectar con el servidor. Inténtalo nuevamente.');
	}
	if (!response.ok) {
		const body = (await response.json().catch(() => null)) as {
			message?: string | string[];
		} | null;
		const message = Array.isArray(body?.message) ? body.message.join(', ') : body?.message;
		throw new WorkspaceApiError(
			response.status,
			response.status >= 500
				? 'El servidor no pudo completar la solicitud. Inténtalo nuevamente.'
				: message || 'No se pudo completar la solicitud.'
		);
	}
	const body = await response.text();
	if (!body.trim()) return undefined as T;
	return JSON.parse(body) as T;
}

export async function listWorkspacePages<T>(
	fetch: typeof globalThis.fetch,
	path: string,
	key: string
): Promise<T[]> {
	const items: T[] = [];
	while (true) {
		const separator = path.includes('?') ? '&' : '?';
		const result = await requestWorkspaceApi<Record<string, unknown> & { total: number }>(
			fetch,
			`${path}${separator}skip=${items.length}&take=100`
		);
		const page = result[key] as T[];
		items.push(...page);
		if (page.length === 0 || items.length >= result.total) return items;
	}
}

export function workspaceApiFailure(cause: unknown): Response {
	if (cause instanceof WorkspaceApiError)
		return json({ message: cause.message }, { status: cause.status });
	return json(
		{ message: 'No pudimos completar la solicitud. Inténtalo nuevamente.' },
		{ status: 500 }
	);
}

export function workspaceLoadFailure(cause: unknown): never {
	if (cause instanceof WorkspaceApiError) error(cause.status, cause.message);
	error(500, 'No pudimos cargar los datos del workspace.');
}
