<script lang="ts">
	import { resolve } from '$app/paths';
	import { invalidateAll } from '$app/navigation';
	import { BookOpen, ClipboardCheck, Users } from '@lucide/svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import type { AuditTeamsResponse, CreatedAudit } from '#lib/types/audit-creation.ts';
	import type { PageProps } from './$types';

	let { data, params }: PageProps = $props();
	let courseId = $state('');
	let auditorId = $state('');
	let selectedTeamIds = $state<string[]>([]);
	let teamOptions = $state<AuditTeamsResponse | null>(null);
	let loadingTeams = $state(false);
	let saving = $state(false);
	let feedback = $state('');
	let createdAudit = $state<CreatedAudit | null>(null);
	let latestTeamRequest = 0;

	const selectedCourse = $derived(data.courses.find((course) => course.id === courseId));
	const selectedAuditor = $derived(data.auditors.find((auditor) => auditor.id === auditorId));
	const selectedTeams = $derived(
		teamOptions?.teams.filter((team) => selectedTeamIds.includes(team.id)) ?? []
	);
	const canCreate = $derived(
		!!selectedCourse &&
			!!selectedAuditor &&
			selectedTeams.length > 0 &&
			!loadingTeams &&
			!saving &&
			!createdAudit
	);
	const teamsEndpoint = $derived(
		resolve('/workspaces/[workspaceId]/audits/teams', { workspaceId: params.workspaceId })
	);
	const createEndpoint = $derived(
		resolve('/workspaces/[workspaceId]/audits/create', { workspaceId: params.workspaceId })
	);

	async function loadTeams(id: string) {
		const requestNumber = ++latestTeamRequest;
		teamOptions = null;
		selectedTeamIds = [];
		createdAudit = null;
		feedback = '';
		if (!id) {
			loadingTeams = false;
			return;
		}
		loadingTeams = true;
		try {
			const response = await fetch(`${teamsEndpoint}?courseId=${encodeURIComponent(id)}`);
			const body = await response.json();
			if (requestNumber !== latestTeamRequest) return;
			if (!response.ok) {
				feedback = body.message || 'No pudimos cargar los equipos de este curso.';
				return;
			}
			teamOptions = body as AuditTeamsResponse;
		} catch {
			if (requestNumber === latestTeamRequest)
				feedback = 'No pudimos cargar los equipos de este curso.';
		} finally {
			if (requestNumber === latestTeamRequest) loadingTeams = false;
		}
	}

	async function createAudit(event: SubmitEvent) {
		event.preventDefault();
		if (!canCreate || !selectedCourse || !selectedAuditor) return;
		feedback = '';
		saving = true;
		try {
			const response = await fetch(createEndpoint, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ courseId, teamIds: selectedTeamIds, auditorId })
			});
			const body = await response.json();
			if (response.status === 409) {
				await invalidateAll();
				await loadTeams(courseId);
				feedback = 'La selección cambió. Actualizamos las opciones; revísalas antes de continuar.';
				return;
			}
			if (!response.ok) {
				feedback = body.message || 'No pudimos crear la auditoría. Inténtalo nuevamente.';
				return;
			}
			createdAudit = body as CreatedAudit;
		} catch {
			feedback = 'No pudimos crear la auditoría. Inténtalo nuevamente.';
		} finally {
			saving = false;
		}
	}
</script>

<svelte:head>
	<title>Crear auditoría | Trace</title>
</svelte:head>

<main class="mx-auto max-w-5xl space-y-8 pb-12">
	<header class="space-y-3">
		<p class="text-sm font-semibold tracking-wide text-primary uppercase">Auditoría</p>
		<h1 class="font-heading text-3xl font-bold tracking-tight">Crear auditoría</h1>
		<p class="max-w-2xl text-muted-foreground">
			Selecciona un curso, los equipos que quieres incluir y el auditor destinatario. Los resultados
			se guardarán con los datos disponibles al crearla.
		</p>
	</header>

	{#if createdAudit}
		<div role="status" class="rounded-xl border border-primary/30 bg-primary/10 p-5">
			<p class="font-semibold">Auditoría creada correctamente</p>
			<p class="mt-1 text-sm">
				{createdAudit.course.title} · {createdAudit.teams.length}
				{createdAudit.teams.length === 1 ? 'equipo' : 'equipos'} · Para {createdAudit.auditor.name}
			</p>
			<p class="mt-1 text-sm text-muted-foreground">
				Fotografía guardada el {new Date(createdAudit.capturedAt).toLocaleString('es-CL')}.
			</p>
		</div>
	{/if}

	{#if feedback}
		<p
			role="alert"
			class="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
		>
			{feedback}
		</p>
	{/if}

	<form onsubmit={createAudit} class="space-y-5">
		<section
			class="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
			aria-labelledby="course-step"
		>
			<div class="mb-5 flex items-start gap-3">
				<span
					class="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
				>
					1
				</span>
				<div>
					<h2 id="course-step" class="font-heading text-xl font-bold">Seleccionar curso</h2>
					<p class="mt-1 text-sm text-muted-foreground">
						Aparecen los cursos publicados que tienen al menos un equipo con colaboradores activos.
					</p>
				</div>
			</div>
			{#if data.courses.length === 0}
				<p class="rounded-lg bg-muted/50 p-4 text-sm">
					Todavía no hay cursos disponibles para auditar en este workspace.
				</p>
			{:else}
				<label for="audit-course" class="mb-2 block text-sm font-semibold">Curso</label>
				<select
					id="audit-course"
					bind:value={courseId}
					onchange={(event) => void loadTeams(event.currentTarget.value)}
					class="min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-primary"
				>
					<option value="">Selecciona un curso</option>
					{#each data.courses as course (course.id)}
						<option value={course.id}>{course.title}</option>
					{/each}
				</select>
			{/if}
		</section>

		<section
			class="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
			aria-labelledby="teams-step"
		>
			<div class="mb-5 flex items-start gap-3">
				<span
					class="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
				>
					2
				</span>
				<div>
					<h2 id="teams-step" class="font-heading text-xl font-bold">Seleccionar equipos</h2>
					<p class="mt-1 text-sm text-muted-foreground">
						Puedes incluir uno o varios equipos que ya tienen asignado este curso.
					</p>
				</div>
			</div>
			{#if !courseId}
				<p class="text-sm text-muted-foreground">
					Selecciona primero un curso para ver sus equipos.
				</p>
			{:else if loadingTeams}
				<p role="status" class="text-sm text-muted-foreground">Cargando equipos…</p>
			{:else if teamOptions && teamOptions.teams.length === 0}
				<p class="rounded-lg bg-muted/50 p-4 text-sm">
					Este curso ya no tiene equipos disponibles. Selecciona otro curso.
				</p>
			{:else if teamOptions}
				<div class="grid gap-3 sm:grid-cols-2">
					{#each teamOptions.teams as team (team.id)}
						<label
							class="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-4 transition-colors hover:border-primary/60 has-checked:border-primary has-checked:bg-primary/5"
						>
							<input
								type="checkbox"
								value={team.id}
								bind:group={selectedTeamIds}
								onchange={() => (createdAudit = null)}
								class="mt-1 size-4 shrink-0 accent-primary"
							/>
							<span>
								<strong class="block text-sm">{team.name}</strong>
								<span class="mt-1 block text-sm text-muted-foreground">
									<Users
										size={14}
										class="mr-1 inline"
										aria-hidden="true"
									/>{team.activeCollaboratorCount}
									{team.activeCollaboratorCount === 1
										? 'colaborador activo'
										: 'colaboradores activos'}
								</span>
								<span class="mt-1 block text-xs text-muted-foreground">
									Plazo: {team.dueAt ? new Date(team.dueAt).toLocaleString('es-CL') : 'Sin plazo'}
								</span>
							</span>
						</label>
					{/each}
				</div>
				<p class="mt-4 text-sm text-muted-foreground">
					{selectedTeams.length}
					{selectedTeams.length === 1 ? 'equipo seleccionado' : 'equipos seleccionados'}
				</p>
			{/if}
		</section>

		<section
			class="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
			aria-labelledby="auditor-step"
		>
			<div class="mb-5 flex items-start gap-3">
				<span
					class="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
				>
					3
				</span>
				<div>
					<h2 id="auditor-step" class="font-heading text-xl font-bold">
						Elegir auditor y confirmar
					</h2>
					<p class="mt-1 text-sm text-muted-foreground">
						La auditoría quedará guardada como una fotografía de este momento.
					</p>
				</div>
			</div>
			{#if data.auditors.length === 0}
				<p class="rounded-lg bg-muted/50 p-4 text-sm">
					No hay auditores activos en este workspace. Agrega uno en Gestión de usuarios para
					continuar.
				</p>
			{:else}
				<label for="audit-auditor" class="mb-2 block text-sm font-semibold">
					Auditor destinatario
				</label>
				<select
					id="audit-auditor"
					bind:value={auditorId}
					onchange={() => (createdAudit = null)}
					class="min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-primary"
				>
					<option value="">Selecciona un auditor</option>
					{#each data.auditors as auditor (auditor.id)}
						<option value={auditor.id}>{auditor.name}</option>
					{/each}
				</select>
			{/if}

			<div class="mt-5 rounded-lg bg-muted/50 p-4 text-sm">
				<p class="font-semibold">Resumen de la auditoría</p>
				<p class="mt-2">
					<BookOpen
						size={15}
						class="mr-1 inline text-primary"
						aria-hidden="true"
					/>{selectedCourse?.title ?? 'Selecciona un curso'}
				</p>
				<p class="mt-1">
					<Users
						size={15}
						class="mr-1 inline text-primary"
						aria-hidden="true"
					/>{selectedTeams.length
						? selectedTeams.map((team) => team.name).join(', ')
						: 'Selecciona al menos un equipo'}
				</p>
				<p class="mt-1">
					<ClipboardCheck
						size={15}
						class="mr-1 inline text-primary"
						aria-hidden="true"
					/>{selectedAuditor?.name ?? 'Selecciona un auditor'}
				</p>
			</div>
			<div class="mt-5 flex justify-end">
				<Button type="submit" disabled={!canCreate} loading={saving}>Crear auditoría</Button>
			</div>
		</section>
	</form>
</main>
