<script lang="ts">
	import { resolve } from '$app/paths';
	import { BookOpen, Clock3, TriangleAlert } from '@lucide/svelte';
	import * as Card from '#lib/components/ui/card/index.ts';
	import type { PageProps } from './$types';

	let { data, params }: PageProps = $props();
	const metricsUrl = $derived(
		resolve('/workspaces/[workspaceId]/metrics', { workspaceId: params.workspaceId })
	);
	const completionRate = $derived(
		data.metrics.summary.assigned
			? Math.round((data.metrics.summary.completed / data.metrics.summary.assigned) * 100)
			: 0
	);
	const summaryCards = $derived([
		{ label: 'Asignaciones', value: data.metrics.summary.assigned, icon: BookOpen },
		{ label: 'Cursos activos', value: data.metrics.summary.active, icon: Clock3 },
		{
			label: 'Vencidos sin completar',
			value: data.metrics.summary.overdueIncomplete,
			icon: TriangleAlert
		}
	]);
</script>

<svelte:head><title>Métricas de {data.metrics.team.name} | Trace</title></svelte:head>

<div class="space-y-8">
	<a
		href={metricsUrl}
		class="inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline"
	>
		← Volver a métricas
	</a>
	<header>
		<h1 class="text-2xl font-bold">{data.metrics.team.name}</h1>
		<p class="mt-2 text-muted-foreground">
			Avance conjunto de los colaboradores activos del equipo.
		</p>
	</header>
	<section aria-labelledby="team-summary" class="space-y-4">
		<h2 id="team-summary" class="text-xl font-bold">Resumen del equipo</h2>
		<div
			class="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(17rem,20rem)_repeat(3,minmax(0,1fr))]"
		>
			<Card.Root class="min-h-64 border-border/60">
				<Card.Header>
					<Card.Title>Cursos completados</Card.Title><Card.Description>
						Del total de asignaciones del equipo
					</Card.Description>
				</Card.Header>
				<Card.Content class="flex flex-1 items-center justify-center">
					<div
						role="img"
						aria-label={`${data.metrics.summary.completed} de ${data.metrics.summary.assigned} asignaciones completadas`}
						class="grid size-36 place-items-center rounded-full p-3"
						style={`background: conic-gradient(var(--primary) 0 ${completionRate}%, var(--surface-container-highest) ${completionRate}% 100%)`}
					>
						<div class="grid size-full place-content-center rounded-full bg-card text-center">
							<span class="text-3xl font-bold">{completionRate}%</span><span
								class="text-sm text-muted-foreground"
							>
								{data.metrics.summary.completed} de {data.metrics.summary.assigned}
							</span>
						</div>
					</div>
				</Card.Content>
			</Card.Root>
			{#each summaryCards as item (item.label)}
				<Card.Root class="min-h-40 border-border/60">
					<Card.Header class="flex flex-row items-start justify-between gap-3">
						<Card.Title>{item.label}</Card.Title><span
							class="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"
						>
							<item.icon class="size-5" aria-hidden="true" />
						</span>
					</Card.Header><Card.Content class="mt-auto">
						<p class="text-4xl font-bold">{item.value}</p>
					</Card.Content>
				</Card.Root>
			{/each}
		</div>
	</section>
	<section aria-labelledby="team-courses" class="space-y-4">
		<h2 id="team-courses" class="text-xl font-bold">Avance por curso</h2>
		{#if data.metrics.courses.length === 0}<p
				class="rounded-xl border border-dashed border-border bg-card p-6 text-muted-foreground"
			>
				Este equipo aún no tiene cursos asignados.
			</p>{:else}
			<div class="grid gap-4 lg:grid-cols-2">
				{#each data.metrics.courses as course (course.courseId)}
					{@const percentage = course.totalModules
						? Math.round((course.completedModules / course.totalModules) * 100)
						: 0}
					<Card.Root class="border-border/60">
						<Card.Header>
							<Card.Title>{course.title}</Card.Title><Card.Description>
								{course.completed} de {course.assigned} asignaciones completadas
							</Card.Description>
						</Card.Header><Card.Content class="space-y-3">
							<div class="flex justify-between gap-3 text-sm">
								<span>
									Módulos completados: {course.completedModules} de {course.totalModules}
								</span><strong>{percentage}%</strong>
							</div>
							<progress
								value={percentage}
								max="100"
								class="h-2 w-full accent-primary"
								aria-label={`Avance de ${course.title}`}
							>
								{percentage}%
							</progress>
							<p class="text-sm text-muted-foreground">
								{course.active} activas · {course.overdueIncomplete} vencidas sin completar
							</p>
						</Card.Content>
					</Card.Root>
				{/each}
			</div>
		{/if}
	</section>
	<section aria-labelledby="team-members" class="space-y-4">
		<h2 id="team-members" class="text-xl font-bold">Colaboradores del equipo</h2>
		{#if data.metrics.members.length === 0}<p
				class="rounded-xl border border-dashed border-border bg-card p-6 text-muted-foreground"
			>
				Este equipo no tiene colaboradores activos.
			</p>{:else}
			<div class="overflow-x-auto rounded-xl border border-border/60 bg-card">
				<table class="w-full min-w-[32rem] text-left text-sm">
					<thead class="border-b border-border bg-muted/50">
						<tr>
							<th scope="col" class="px-5 py-3">Colaborador</th><th scope="col" class="px-5 py-3">
								Completados
							</th><th scope="col" class="px-5 py-3">Activos</th><th scope="col" class="px-5 py-3">
								Vencidos
							</th><th scope="col" class="px-5 py-3">Detalle</th>
						</tr>
					</thead><tbody>
						{#each data.metrics.members as member (member.id)}<tr
								class="border-b border-border/60 last:border-0"
							>
								<td class="px-5 py-4 font-medium">{member.name}</td><td class="px-5 py-4">
									{member.summary.completed}
								</td><td class="px-5 py-4">{member.summary.active}</td><td class="px-5 py-4">
									{member.summary.overdueIncomplete}
								</td><td class="px-5 py-4">
									<a
										href={resolve('/workspaces/[workspaceId]/metrics/collaborators/[userId]', {
											workspaceId: params.workspaceId,
											userId: member.id
										})}
										class="font-semibold text-primary underline-offset-4 hover:underline"
									>
										Ver métricas de {member.name}
									</a>
								</td>
							</tr>{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</section>
</div>
