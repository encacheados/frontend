import { describe, expect, it, vi } from 'vitest';
import { getWorkspaceContext } from './workspace-context.ts';

describe('workspace context', () => {
	it('allows an auditor to open an assigned workspace', async () => {
		const context = {
			user: { id: 'auditor-id', name: 'Andrea Soto' },
			workspace: { id: 'workspace-id', name: 'Andes - Obras' }
		};
		const fetch = vi.fn(async (url: string) =>
			Response.json(
				url.endsWith('/api/workspaces/context')
					? context
					: [{ id: 'workspace-id', role: 'auditor' }]
			)
		);

		await expect(
			getWorkspaceContext(fetch as typeof globalThis.fetch, 'https://api.test')
		).resolves.toEqual({
			context,
			role: 'auditor'
		});
	});
});
