<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import {
		BookOpen,
		CalendarDays,
		ChevronDown,
		CircleCheck,
		Clock3,
		Hourglass,
		TriangleAlert,
		Users
	} from '@lucide/svelte';
	import * as Card from '#lib/components/ui/card/index.ts';
	import type { AuditDetail, AuditListItem } from '#lib/types/audits.ts';

	let {
		userName,
		workspaceId,
		audits,
		detail
	}: {
		userName: string;
		workspaceId: string;
		audits: AuditListItem[];
		detail: AuditDetail | null;
	} = $props();

	const dateFormatter = new Intl.DateTimeFormat('es-CL', {
		dateStyle: 'long',
		timeStyle: 'short',
		timeZone: 'America/Santiago'
	});
	const selectedAudit = $derived(audits.find((audit) => audit.id === detail?.id));
	const multipleTeams = $derived((detail?.targets.length ?? 0) > 1);
	const totalCards = $derived(
		detail
			? [
					{ label: 'Asignaciones', value: detail.aggregate.summary.assigned, icon: BookOpen },
					{
						label: 'Completadas a tiempo',
						value: detail.aggregate.summary.completedOnTime,
						icon: CircleCheck
					},
					{
						label: 'Completadas tarde',
						value: detail.aggregate.summary.completedLate,
						icon: Clock3
					},
					{
						label: 'Vencidas sin completar',
						value: detail.aggregate.summary.overdueIncomplete,
						icon: TriangleAlert
					}
				]
			: []
	);

	function formatDate(value: string | null) {
		if (!value) return 'Sin plazo';
		const date = new Date(value);
		return Number.isNaN(date.getTime()) ? 'Fecha no disponible' : dateFormatter.format(date);
	}

	function auditLabel(audit: AuditListItem) {
		return `${audit.courses.map((course) => course.title).join(', ') || 'Auditoría'} · ${formatDate(audit.capturedAt)}`;
	}

	function openAudit(id: string) {
		void goto(
			resolve(`/workspaces/[workspaceId]?auditId=${encodeURIComponent(id)}`, { workspaceId })
		);
	}

	function teamCards(target: AuditDetail['targets'][number]) {
		return [
			{ label: 'Asignaciones', value: target.summary.assigned, icon: BookOpen },
			{ label: 'Completadas a tiempo', value: target.summary.completedOnTime, icon: CircleCheck },
			{ label: 'Completadas tarde', value: target.summary.completedLate, icon: Clock3 },
			{
				label: 'Vencidas sin completar',
				value: target.summary.overdueIncomplete,
				icon: TriangleAlert
			},
			{ label: 'En curso al capturar', value: target.summary.active, icon: Hourglass }
		];
	}
</script>

<svelte:head><title>Mis auditorías | Trace</title></svelte:head>

<div class="mx-auto max-w-7xl space-y-8">
	<header class="space-y-2">
		<p class="text-sm font-semibold uppercase tracking-wide text-primary">Auditorías</p>
		<h1 class="text-3xl font-bold">Hola, {userName}</h1>
		<p class="text-muted-foreground">Consulta el cumplimiento registrado en cada auditoría.</p>
	</header>

	{#if audits.length === 0}
		<Card.Root class="border-border/60">
			<Card.Header>
				<Card.Title>Aún no tienes auditorías</Card.Title>
				<Card.Description>
					Cuando te asignen una auditoría, sus resultados aparecerán aquí.
				</Card.Description>
			</Card.Header>
		</Card.Root>
	{:else if detail}
		<section aria-labelledby="history-title" class="space-y-3">
			<h2 id="history-title" class="text-xl font-bold">Historial de auditorías</h2>
			<label for="audit-history" class="block text-sm font-semibold">Auditoría seleccionada</label>
			<select
				id="audit-history"
				value={detail.id}
				onchange={(event) => openAudit(event.currentTarget.value)}
				class="block w-full max-w-2xl rounded-lg border border-input bg-background px-4 py-3 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
			>
				{#each audits as audit (audit.id)}
					<option value={audit.id}>{auditLabel(audit)}</option>
				{/each}
			</select>
		</section>

		<section aria-labelledby="audit-title" class="space-y-5">
			<div>
				<h2 id="audit-title" class="text-2xl font-bold">
					{selectedAudit?.courses.map((course) => course.title).join(', ') ?? 'Auditoría'}
				</h2>
				<p class="mt-1 text-sm text-muted-foreground">
					Fotografía del {formatDate(detail.capturedAt)} · {detail.targets.length}
					{detail.targets.length === 1 ? 'equipo' : 'equipos'}
				</p>
			</div>
			<h3 class="text-xl font-bold">
				{multipleTeams
					? 'Resumen de todos los equipos'
					: (detail.targets[0]?.team.name ?? 'Resultados')}
			</h3>
			{#if !multipleTeams && detail.targets[0]}
				<p class="text-sm text-muted-foreground">
					Fecha límite: {formatDate(detail.targets[0].dueAt)}
				</p>
			{/if}
			<div
				class="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(17rem,20rem)_repeat(3,minmax(0,1fr))]"
			>
				<Card.Root class="min-h-64 border-border/60">
					<Card.Header>
						<Card.Title>Cumplimiento a tiempo</Card.Title>
						<Card.Description>Según las asignaciones registradas</Card.Description>
					</Card.Header>
					<Card.Content class="flex flex-1 items-center justify-center">
						<div
							role="img"
							aria-label={`${detail.aggregate.summary.completedOnTime} de ${detail.aggregate.summary.assigned} asignaciones completadas a tiempo`}
							class="grid size-36 place-items-center rounded-full p-3"
							style={`background: conic-gradient(var(--primary) 0 ${detail.aggregate.compliancePercentage ?? 0}%, var(--surface-container-highest) ${detail.aggregate.compliancePercentage ?? 0}% 100%)`}
						>
							<div class="grid size-full place-content-center rounded-full bg-card text-center">
								<span class="text-3xl font-bold">
									{detail.aggregate.compliancePercentage === null
										? '—'
										: `${detail.aggregate.compliancePercentage}%`}
								</span>
								<span class="text-sm text-muted-foreground">
									{detail.aggregate.summary.completedOnTime} de {detail.aggregate.summary.assigned}
								</span>
							</div>
						</div>
					</Card.Content>
				</Card.Root>
				{#each totalCards.slice(0, 3) as card (card.label)}
					<Card.Root class="min-h-40 border-border/60">
						<Card.Header class="flex flex-row items-start justify-between gap-3">
							<Card.Title>{card.label}</Card.Title>
							<span
								class="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"
							>
								<card.icon class="size-5" aria-hidden="true" />
							</span>
						</Card.Header>
						<Card.Content class="mt-auto text-4xl font-bold">{card.value}</Card.Content>
					</Card.Root>
				{/each}
			</div>
			<div class="grid gap-4 sm:grid-cols-3">
				<Card.Root class="border-border/60">
					<Card.Header class="flex flex-row items-center justify-between gap-3">
						<Card.Title>Vencidas sin completar</Card.Title><TriangleAlert
							class="size-5 text-primary"
							aria-hidden="true"
						/>
					</Card.Header>
					<Card.Content class="text-3xl font-bold">
						{detail.aggregate.summary.overdueIncomplete}
					</Card.Content>
				</Card.Root>
				<Card.Root class="border-border/60">
					<Card.Header class="flex flex-row items-center justify-between gap-3">
						<Card.Title>En curso al capturar</Card.Title><Clock3
							class="size-5 text-primary"
							aria-hidden="true"
						/>
					</Card.Header>
					<Card.Content class="text-3xl font-bold">{detail.aggregate.summary.active}</Card.Content>
				</Card.Root>
				<Card.Root class="border-border/60">
					<Card.Header class="flex flex-row items-center justify-between gap-3">
						<Card.Title>Personas distintas</Card.Title><Users
							class="size-5 text-primary"
							aria-hidden="true"
						/>
					</Card.Header>
					<Card.Content class="text-3xl font-bold">
						{detail.aggregate.uniqueMemberCount}
					</Card.Content>
				</Card.Root>
			</div>
			{#if multipleTeams}
				<p class="text-sm text-muted-foreground">
					Las asignaciones se suman por equipo. «Personas distintas» cuenta a cada persona una sola
					vez.
				</p>
			{/if}
		</section>

		{#if multipleTeams}
			<section aria-labelledby="teams-title" class="space-y-4">
				<h2 id="teams-title" class="text-xl font-bold">Detalle por equipo</h2>
				<div class="space-y-3">
					{#each detail.targets as target (`${target.team.id}:${target.course.id}`)}
						<details class="group rounded-xl border border-border/60 bg-card open:shadow-sm">
							<summary
								class="flex cursor-pointer list-none flex-wrap items-center gap-3 px-5 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden"
							>
								<div class="min-w-0 flex-1">
									<h3 class="font-semibold">{target.team.name}</h3>
									<p class="mt-1 text-sm text-muted-foreground">{target.course.title}</p>
								</div>
								<span
									class="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary"
								>
									{target.compliancePercentage === null
										? 'Sin datos'
										: `${target.compliancePercentage}%`}
								</span>
								<ChevronDown
									class="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
									aria-hidden="true"
								/>
							</summary>
							<div class="border-t border-border/60 px-5 py-6">
								<p class="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
									<CalendarDays class="size-4 shrink-0" aria-hidden="true" />
									Fecha límite: {formatDate(target.dueAt)}
								</p>
								<div class="grid items-center gap-8 lg:grid-cols-[minmax(11rem,15rem)_1fr]">
									<div class="flex justify-center lg:justify-start">
										<div
											role="img"
											aria-label={`${target.summary.completedOnTime} de ${target.summary.assigned} asignaciones de ${target.team.name} completadas a tiempo`}
											class="grid size-44 place-items-center rounded-full p-3"
											style={`background: conic-gradient(var(--primary) 0 ${target.compliancePercentage ?? 0}%, var(--surface-container-highest) ${target.compliancePercentage ?? 0}% 100%)`}
										>
											<div
												class="grid size-full place-content-center rounded-full bg-card text-center"
											>
												<span class="text-3xl font-bold">
													{target.compliancePercentage === null
														? '—'
														: `${target.compliancePercentage}%`}
												</span>
												<span class="text-xs text-muted-foreground">Cumplimiento a tiempo</span>
											</div>
										</div>
									</div>
									<dl class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
										{#each teamCards(target) as metric (metric.label)}
											<div class="rounded-lg border border-border/60 bg-background p-4">
												<dt class="flex items-center gap-2 text-sm text-muted-foreground">
													<metric.icon class="size-4 shrink-0 text-primary" aria-hidden="true" />
													{metric.label}
												</dt>
												<dd class="mt-3 text-2xl font-bold">{metric.value}</dd>
											</div>
										{/each}
									</dl>
								</div>
							</div>
						</details>
					{/each}
				</div>
			</section>
		{/if}
	{/if}
</div>
