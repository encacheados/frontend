<script lang="ts">
	import { resolve } from '$app/paths';
	import { BookOpen, Users, ArrowRight, ChartNoAxesColumn } from '@lucide/svelte';
	import * as Card from '#lib/components/ui/card/index.ts';
	import * as Tooltip from '#lib/components/ui/tooltip/index.ts';
	import type { PageProps } from './$types';

	let { data, params }: PageProps = $props();
	let selectedTeamId = $state('');
	const visibleMembers = $derived(
		selectedTeamId
			? data.members.filter((member) => member.teams.some((team) => team.id === selectedTeamId))
			: data.members
	);
	const selectedTeam = $derived(data.teams.find((team) => team.id === selectedTeamId));
	const selectedTeamHasMetrics = $derived(
		data.compliance.some(
			(team) => team.teamId === selectedTeamId && team.compliancePercentage !== null
		)
	);
	const globalCompliance = $derived(
		data.summary.compliancePercentage === null
			? 0
			: Math.min(100, Math.max(0, data.summary.compliancePercentage))
	);
</script>

<svelte:head>
	<title>Métricas | Trace</title>
</svelte:head>

<div class="space-y-9">
	<header>
		<h1 class="text-2xl font-bold">Métricas del workspace</h1>
		<p class="mt-2 text-muted-foreground">
			Revisa el cumplimiento general y el avance de tus equipos y colaboradores.
		</p>
	</header>

	<section aria-labelledby="overview-title" class="space-y-4">
		<h2 id="overview-title" class="text-xl font-bold">Resumen general</h2>
		<div
			class="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(17rem,20rem)_repeat(3,minmax(0,1fr))]"
		>
			<Card.Root class="min-h-64 border-border/60">
				<Card.Header>
					<Card.Title>Cumplimiento global</Card.Title><Card.Description>
						Asignaciones cumplidas dentro de plazo
					</Card.Description>
				</Card.Header>
				<Card.Content class="flex flex-1 items-center justify-center">
					<div
						role="img"
						aria-label={data.summary.compliancePercentage === null
							? 'Sin datos de cumplimiento global'
							: `${data.summary.compliancePercentage}% de cumplimiento global`}
						class="grid size-36 place-items-center rounded-full p-3"
						style={`background: conic-gradient(var(--primary) 0 ${globalCompliance}%, var(--surface-container-highest) ${globalCompliance}% 100%)`}
					>
						<div class="grid size-full place-content-center rounded-full bg-card text-center">
							<span class="text-3xl font-bold">
								{data.summary.compliancePercentage === null
									? '—'
									: `${data.summary.compliancePercentage}%`}
							</span>
						</div>
					</div>
				</Card.Content>
			</Card.Root>
			{#each [{ label: 'Cursos activos', value: data.summary.activeCourses, icon: BookOpen }, { label: 'Personas inscritas', value: data.summary.enrolledPeople, icon: Users }, { label: 'Equipos', value: data.teams.length, icon: ChartNoAxesColumn }] as item (item.label)}
				<Card.Root class="min-h-40 border-border/60">
					<Card.Header class="flex flex-row items-center justify-between gap-3">
						<Card.Title class="text-base">{item.label}</Card.Title>
						<span
							class="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"
						>
							<item.icon class="size-5" aria-hidden="true" />
						</span>
					</Card.Header>
					<Card.Content><p class="text-3xl font-bold">{item.value}</p></Card.Content>
				</Card.Root>
			{/each}
		</div>
	</section>

	<section aria-labelledby="teams-title" class="space-y-4">
		<div>
			<h2 id="teams-title" class="text-xl font-bold">Equipos</h2>
			<p class="mt-1 text-sm text-muted-foreground">
				El porcentaje refleja el cumplimiento de plazos. Abre un equipo para ver sus cursos y
				colaboradores.
			</p>
		</div>
		{#if data.teams.length === 0}
			<p class="rounded-xl border border-dashed border-border bg-card p-6 text-muted-foreground">
				Todavía no hay equipos en este workspace.
			</p>
		{:else}
			<div class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
				{#each data.teams as team (team.id)}
					{@const compliance = data.compliance.find(
						(item) => item.teamId === team.id
					)?.compliancePercentage}
					{#if compliance == null}
						<Tooltip.Root>
							<Tooltip.Trigger>
								{#snippet child({ props })}
									<button
										{...props}
										type="button"
										aria-disabled="true"
										class="flex w-full cursor-not-allowed items-center justify-between gap-4 rounded-xl border border-border/60 bg-card p-5 text-left text-muted-foreground focus-visible:outline-2 focus-visible:outline-primary"
									>
										<span>
											<span class="block font-semibold">{team.name}</span><span
												class="mt-1 block text-sm"
											>
												Sin datos de cumplimiento
											</span>
										</span>
									</button>
								{/snippet}
							</Tooltip.Trigger>
							<Tooltip.Content>
								Este equipo aún no tiene datos para mostrar sus métricas.
							</Tooltip.Content>
						</Tooltip.Root>
					{:else}
						<a
							href={resolve('/workspaces/[workspaceId]/metrics/teams/[teamId]', {
								workspaceId: params.workspaceId,
								teamId: team.id
							})}
							class="group flex items-center justify-between gap-4 rounded-xl border border-border/60 bg-card p-5 hover:border-primary focus-visible:outline-2 focus-visible:outline-primary"
						>
							<span>
								<span class="block font-semibold">{team.name}</span><span
									class="mt-1 block text-sm text-muted-foreground"
								>
									{compliance}% de cumplimiento
								</span>
							</span>
							<ArrowRight
								class="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-1"
								aria-hidden="true"
							/>
						</a>
					{/if}
				{/each}
			</div>
		{/if}
	</section>

	<section aria-labelledby="people-title" class="space-y-4">
		<div class="flex flex-wrap items-end justify-between gap-4">
			<div>
				<h2 id="people-title" class="text-xl font-bold">Colaboradores</h2>
				<p class="mt-1 text-sm text-muted-foreground">
					Consulta el avance individual, incluso de quienes aún no pertenecen a un equipo.
				</p>
			</div>
			<div class="min-w-48">
				<label for="team-filter" class="mb-1 block text-sm font-medium">Filtrar por equipo</label>
				<select
					id="team-filter"
					bind:value={selectedTeamId}
					class="w-full rounded-lg border border-border bg-card px-3 py-2 text-foreground"
				>
					<option value="">Todos los equipos</option>
					{#each data.teams as team (team.id)}<option value={team.id}>{team.name}</option>{/each}
				</select>
			</div>
		</div>
		{#if selectedTeam && selectedTeamHasMetrics}
			<a
				href={resolve('/workspaces/[workspaceId]/metrics/teams/[teamId]', {
					workspaceId: params.workspaceId,
					teamId: selectedTeam.id
				})}
				class="inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
			>
				Ver métricas de {selectedTeam.name}<ArrowRight class="size-4" aria-hidden="true" />
			</a>
		{:else if selectedTeam}
			<Tooltip.Root>
				<Tooltip.Trigger>
					{#snippet child({ props })}
						<button
							{...props}
							type="button"
							aria-disabled="true"
							class="cursor-not-allowed font-semibold text-muted-foreground"
						>
							Ver métricas de {selectedTeam.name}
						</button>
					{/snippet}
				</Tooltip.Trigger>
				<Tooltip.Content>Este equipo aún no tiene datos para mostrar sus métricas.</Tooltip.Content>
			</Tooltip.Root>
		{/if}
		{#if visibleMembers.length === 0}
			<p class="rounded-xl border border-dashed border-border bg-card p-6 text-muted-foreground">
				No hay colaboradores para esta selección.
			</p>
		{:else}
			<div class="overflow-x-auto rounded-xl border border-border/60 bg-card">
				<table class="w-full min-w-[36rem] text-left text-sm">
					<thead class="border-b border-border bg-muted/50">
						<tr>
							<th class="px-5 py-3 font-semibold" scope="col">Colaborador</th><th
								class="px-5 py-3 font-semibold"
								scope="col"
							>
								Estado
							</th><th class="px-5 py-3 font-semibold" scope="col">Equipos</th><th
								class="px-5 py-3 font-semibold"
								scope="col"
							>
								Detalle
							</th>
						</tr>
					</thead>
					<tbody>
						{#each visibleMembers as member (member.id)}
							<tr class="border-b border-border/60 last:border-b-0">
								<td class="px-5 py-4 font-medium">{member.name}</td>
								<td class="px-5 py-4">{member.status === 'active' ? 'Activo' : 'Inactivo'}</td>
								<td class="px-5 py-4">
									{member.teams.length
										? member.teams.map((team) => team.name).join(', ')
										: 'Sin equipo'}
								</td>
								<td class="px-5 py-4">
									<a
										class="font-semibold text-primary underline-offset-4 hover:underline"
										href={resolve('/workspaces/[workspaceId]/metrics/collaborators/[userId]', {
											workspaceId: params.workspaceId,
											userId: member.id
										})}
									>
										Ver métricas de {member.name}
									</a>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</section>
</div>
