<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';
	import * as Card from '#lib/components/ui/card/index.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import {
		CERTIFICATES_PAGE_SIZE,
		MAX_CERTIFICATES_PER_DOWNLOAD,
		type CertificateSummary
	} from '#lib/types/certificates.ts';

	let { data, params }: PageProps = $props();
	let selectedIds = $state<string[]>([]);
	let selectionAlert = $state('');
	let downloadError = $state('');
	let downloadingId = $state<string | null>(null);
	let downloadingMany = $state(false);

	const certificates = $derived(data.certificateList.certificates);
	const totalPages = $derived(
		Math.max(1, Math.ceil(data.certificateList.total / CERTIFICATES_PAGE_SIZE))
	);
	const allPageSelected = $derived(
		certificates.length > 0 &&
			certificates.every((certificate) => selectedIds.includes(certificate.id))
	);
	const batchDownloadPath = $derived(
		resolve('/workspaces/[workspaceId]/certificates/download', { workspaceId: params.workspaceId })
	);

	function formatDate(value: string) {
		const date = new Date(value);
		if (Number.isNaN(date.getTime())) return 'Fecha no disponible';
		return new Intl.DateTimeFormat('es-CL', {
			day: 'numeric',
			month: 'short',
			year: 'numeric',
			timeZone: 'America/Santiago'
		}).format(date);
	}

	function showSelectionLimit() {
		selectionAlert = `Puedes descargar hasta ${MAX_CERTIFICATES_PER_DOWNLOAD} certificados a la vez. Desmarca alguno para seleccionar otro.`;
	}

	function toggleCertificate(id: string, checked: boolean) {
		if (!checked) {
			selectedIds = selectedIds.filter((selected) => selected !== id);
			selectionAlert = '';
			return;
		}
		if (selectedIds.includes(id)) return;
		if (selectedIds.length >= MAX_CERTIFICATES_PER_DOWNLOAD) {
			showSelectionLimit();
			return;
		}
		selectedIds = [...selectedIds, id];
		selectionAlert = '';
	}

	function togglePage(checked: boolean) {
		const pageIds = certificates.map((certificate) => certificate.id);
		if (!checked) {
			selectedIds = selectedIds.filter((id) => !pageIds.includes(id));
			selectionAlert = '';
			return;
		}
		const missing = pageIds.filter((id) => !selectedIds.includes(id));
		if (selectedIds.length + missing.length > MAX_CERTIFICATES_PER_DOWNLOAD) {
			showSelectionLimit();
			return;
		}
		selectedIds = [...selectedIds, ...missing];
		selectionAlert = '';
	}

	async function responseError(response: Response) {
		const body = (await response.json().catch(() => null)) as {
			message?: string | string[];
		} | null;
		const message = Array.isArray(body?.message) ? body.message.join(', ') : body?.message;
		return message || 'No pudimos descargar los certificados. Inténtalo nuevamente.';
	}

	function saveFile(blob: Blob, fileName: string) {
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = fileName;
		document.body.appendChild(link);
		link.click();
		link.remove();
		window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
	}

	async function downloadCertificate(certificate: CertificateSummary) {
		if (downloadingId || downloadingMany) return;
		downloadError = '';
		downloadingId = certificate.id;
		try {
			const path = resolve('/workspaces/[workspaceId]/certificates/download/[certificateId]', {
				workspaceId: params.workspaceId,
				certificateId: certificate.id
			});
			const response = await fetch(path);
			if (!response.ok) throw new Error(await responseError(response));
			saveFile(await response.blob(), certificate.fileName);
		} catch (cause) {
			downloadError =
				cause instanceof Error
					? cause.message
					: 'No pudimos descargar el certificado. Inténtalo nuevamente.';
		} finally {
			downloadingId = null;
		}
	}

	async function downloadSelected() {
		if (downloadingId || downloadingMany || selectedIds.length === 0) return;
		if (selectedIds.length > MAX_CERTIFICATES_PER_DOWNLOAD) {
			showSelectionLimit();
			return;
		}
		downloadError = '';
		downloadingMany = true;
		try {
			const response = await fetch(batchDownloadPath, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ certificateIds: selectedIds })
			});
			if (!response.ok) throw new Error(await responseError(response));
			saveFile(await response.blob(), 'certificados.zip');
		} catch (cause) {
			downloadError =
				cause instanceof Error
					? cause.message
					: 'No pudimos descargar los certificados. Inténtalo nuevamente.';
		} finally {
			downloadingMany = false;
		}
	}
</script>

<svelte:head>
	<title>Mis certificados | Trace</title>
</svelte:head>

<section class="space-y-6">
	<header class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-bold">Mis certificados</h1>
			<p class="mt-2 text-muted-foreground">
				Descarga los certificados de los cursos que completaste.
			</p>
		</div>
		{#if data.certificateList.total > 0}
			<Button
				onclick={downloadSelected}
				disabled={selectedIds.length === 0 || downloadingId !== null}
				loading={downloadingMany}
			>
				Descargar seleccionados{selectedIds.length ? ` (${selectedIds.length})` : ''}
			</Button>
		{/if}
	</header>

	{#if selectionAlert}
		<p role="alert" class="rounded-lg border border-warning bg-warning-container px-4 py-3 text-sm">
			{selectionAlert}
		</p>
	{/if}
	{#if downloadError}
		<p role="alert" class="rounded-lg border border-error bg-error-container px-4 py-3 text-sm">
			{downloadError}
		</p>
	{/if}

	<Card.Root class="border-border/60">
		<Card.Header>
			<Card.Title>Certificados emitidos</Card.Title>
			<Card.Description>
				{data.certificateList.total}
				{data.certificateList.total === 1 ? 'certificado disponible' : 'certificados disponibles'}
			</Card.Description>
		</Card.Header>
		<Card.Content>
			{#if data.certificateList.total === 0}
				<div class="rounded-lg border border-dashed border-border px-6 py-10 text-center">
					<p class="font-semibold">Todavía no tienes certificados</p>
					<p class="mt-2 text-sm text-muted-foreground">
						Cuando completes un curso y se emita su certificado, aparecerá aquí.
					</p>
				</div>
			{:else}
				<div class="overflow-x-auto">
					<table class="w-full text-left text-sm">
						<caption class="sr-only">Certificados de cursos completados</caption>
						<thead class="border-b border-border bg-muted text-muted-foreground">
							<tr>
								<th scope="col" class="w-12 px-4 py-3">
									<input
										type="checkbox"
										aria-label="Seleccionar certificados de esta página"
										checked={allPageSelected}
										onchange={(event) => {
											togglePage(event.currentTarget.checked);
											event.currentTarget.checked = allPageSelected;
										}}
										class="size-4 accent-primary"
									/>
								</th>
								<th scope="col" class="px-4 py-3 font-medium">Curso</th>
								<th scope="col" class="px-4 py-3 font-medium">Fecha de emisión</th>
								<th scope="col" class="px-4 py-3 font-medium">Archivo</th>
							</tr>
						</thead>
						<tbody>
							{#each certificates as certificate (certificate.id)}
								<tr class="border-b border-border last:border-0">
									<td class="px-4 py-3">
										<input
											type="checkbox"
											aria-label={`Seleccionar certificado de ${certificate.courseTitle}`}
											checked={selectedIds.includes(certificate.id)}
											onchange={(event) => {
												toggleCertificate(certificate.id, event.currentTarget.checked);
												event.currentTarget.checked = selectedIds.includes(certificate.id);
											}}
											class="size-4 accent-primary"
										/>
									</td>
									<th scope="row" class="px-4 py-3 font-medium">{certificate.courseTitle}</th>
									<td class="px-4 py-3 text-muted-foreground">{formatDate(certificate.issuedAt)}</td
									>
									<td class="px-4 py-3">
										<Button
											variant="tertiary"
											class="-ml-4"
											aria-label={`Descargar PDF de ${certificate.courseTitle}`}
											loading={downloadingId === certificate.id}
											disabled={downloadingMany || downloadingId !== null}
											onclick={() => downloadCertificate(certificate)}
										>
											Descargar PDF
										</Button>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
				<p role="status" class="mt-4 text-sm text-muted-foreground">
					{selectedIds.length} de {MAX_CERTIFICATES_PER_DOWNLOAD} certificados seleccionados
				</p>
			{/if}
		</Card.Content>
	</Card.Root>

	{#if data.certificateList.total > 0}
		<nav aria-label="Páginas de certificados" class="flex items-center justify-end gap-3 text-sm">
			{#if data.page > 1}
				<a
					href={resolve(`/workspaces/[workspaceId]/certificates?page=${data.page - 1}`, {
						workspaceId: params.workspaceId
					})}
					class="font-semibold text-primary hover:underline"
				>
					Anterior
				</a>
			{/if}
			<span>Página {data.page} de {totalPages}</span>
			{#if data.page < totalPages}
				<a
					href={resolve(`/workspaces/[workspaceId]/certificates?page=${data.page + 1}`, {
						workspaceId: params.workspaceId
					})}
					class="font-semibold text-primary hover:underline"
				>
					Siguiente
				</a>
			{/if}
		</nav>
	{/if}
</section>
