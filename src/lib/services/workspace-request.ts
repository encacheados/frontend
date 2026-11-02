export type WorkspaceRequestResult<T> =
	{ ok: true; data: T } | { ok: false; status: number; message: string };

export async function postWorkspaceRequest<T>(
	url: string,
	body: unknown
): Promise<WorkspaceRequestResult<T>> {
	return workspaceRequest<T>(url, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body)
	});
}

export async function getWorkspaceRequest<T>(url: string): Promise<WorkspaceRequestResult<T>> {
	return workspaceRequest<T>(url);
}

async function workspaceRequest<T>(
	url: string,
	init?: RequestInit
): Promise<WorkspaceRequestResult<T>> {
	try {
		const response = await fetch(url, init);
		const payload = await response.json().catch(() => null);
		if (!response.ok)
			return {
				ok: false,
				status: response.status,
				message: payload?.message || 'No pudimos completar la solicitud.'
			};
		if (payload === null)
			return { ok: false, status: 502, message: 'El servidor devolvió una respuesta inválida.' };
		return { ok: true, data: payload as T };
	} catch {
		return {
			ok: false,
			status: 503,
			message: 'No pudimos conectar con el servidor. Inténtalo nuevamente.'
		};
	}
}
