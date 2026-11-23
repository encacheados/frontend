import '../../../../app.css';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import CertificatesPage from './+page.svelte';
import { workspaceContextMock } from '#lib/mocks/workspace-context.ts';

const certificates = Array.from({ length: 21 }, (_, index) => ({
	id: `00000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`,
	courseId: `11111111-1111-4111-8111-${String(index + 1).padStart(12, '0')}`,
	courseTitle: `Curso ${index + 1}`,
	issuedAt: '2026-11-22T12:00:00.000Z',
	fileName: `curso-${index + 1}.pdf`
}));

afterEach(() => vi.restoreAllMocks());

describe('certificate selection', () => {
	it('requests the selected PDFs as one ZIP and downloads an individual PDF', async () => {
		const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
			const url = String(input);
			if (url.endsWith('/certificates/download'))
				return new Response('ZIP', { headers: { 'Content-Type': 'application/zip' } });
			if (url.endsWith(`/certificates/download/${certificates[0].id}`))
				return new Response('%PDF', { headers: { 'Content-Type': 'application/pdf' } });
			throw new Error(`Unexpected request: ${url}`);
		});
		vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
		await render(CertificatesPage, {
			form: null,
			data: {
				workspaceContext: { ...structuredClone(workspaceContextMock), role: 'collaborator' },
				certificateList: { certificates: certificates.slice(0, 2), total: 2 },
				page: 1
			},
			params: { workspaceId: 'workspace-demo' }
		});

		await page.getByRole('checkbox', { name: 'Seleccionar certificado de Curso 1' }).click();
		await page.getByRole('checkbox', { name: 'Seleccionar certificado de Curso 2' }).click();
		await page.getByRole('button', { name: 'Descargar seleccionados (2)' }).click();
		await vi.waitFor(() =>
			expect(fetchMock).toHaveBeenCalledWith(
				'/workspaces/workspace-demo/certificates/download',
				expect.objectContaining({
					method: 'POST',
					body: JSON.stringify({ certificateIds: certificates.slice(0, 2).map((item) => item.id) })
				})
			)
		);

		await page.getByRole('button', { name: 'Descargar PDF de Curso 1' }).click();
		await vi.waitFor(() =>
			expect(fetchMock).toHaveBeenCalledWith(
				`/workspaces/workspace-demo/certificates/download/${certificates[0].id}`
			)
		);
	});

	it('keeps the first 20 selected and warns when attempting one more', async () => {
		const workspaceContext = {
			...structuredClone(workspaceContextMock),
			role: 'collaborator' as const
		};
		const rendered = await render(CertificatesPage, {
			form: null,
			data: {
				workspaceContext,
				certificateList: { certificates: certificates.slice(0, 20), total: 21 },
				page: 1
			},
			params: { workspaceId: 'workspace-demo' }
		});

		await page.getByRole('checkbox', { name: 'Seleccionar certificados de esta página' }).click();
		await rendered.rerender({
			data: {
				workspaceContext,
				certificateList: { certificates: certificates.slice(20), total: 21 },
				page: 2
			}
		});
		await page.getByRole('checkbox', { name: 'Seleccionar certificado de Curso 21' }).click();

		await expect
			.element(page.getByRole('alert'))
			.toHaveTextContent(
				'Puedes descargar hasta 20 certificados a la vez. Desmarca alguno para seleccionar otro.'
			);
		await expect
			.element(page.getByRole('checkbox', { name: 'Seleccionar certificado de Curso 21' }))
			.not.toBeChecked();
		await expect
			.element(page.getByRole('status'))
			.toHaveTextContent('20 de 20 certificados seleccionados');
	});
});
