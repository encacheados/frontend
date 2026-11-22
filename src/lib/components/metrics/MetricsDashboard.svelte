<script lang="ts">
	import BookOpenIcon from '@lucide/svelte/icons/book-open';
	import Clock3Icon from '@lucide/svelte/icons/clock-3';
	import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert';
	import * as Card from '#lib/components/ui/card/index.ts';
	import type { CourseMetricState, PersonalMetrics } from '#lib/types/metrics.ts';

	let { metrics }: { metrics: PersonalMetrics } = $props();

	const completionRate = $derived(
		metrics.summary.assigned > 0
			? Math.min(
					100,
					Math.max(0, Math.round((metrics.summary.completed / metrics.summary.assigned) * 100))
				)
			: 0
	);
	const summaryCards = $derived([
		{ label: 'Cursos asignados', value: metrics.summary.assigned, icon: BookOpenIcon },
		{ label: 'Cursos activos', value: metrics.summary.active, icon: Clock3Icon },
		{
			label: 'Vencidos sin completar',
			value: metrics.summary.overdueIncomplete,
			icon: TriangleAlertIcon
		}
	]);
	const stateLabels: Record<CourseMetricState, string> = {
		completed: 'Completado',
		overdue_incomplete: 'Vencido sin completar',
		active: 'Activo'
	};
	const stateColors: Record<CourseMetricState, string> = {
		completed: 'bg-success-container text-foreground',
		overdue_incomplete: 'bg-error-container text-error',
		active: 'bg-primary-container text-foreground'
	};
	const dateFormatter = new Intl.DateTimeFormat('es-CL', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		timeZone: 'America/Santiago'
	});

	function formatDate(value: string | null) {
		if (!value) return 'Sin plazo';
		const date = new Date(value);
		return Number.isNaN(date.getTime()) ? 'Fecha no disponible' : dateFormatter.format(date);
	}
</script>

<div class="space-y-8">
	<section aria-labelledby="metrics-summary-title" class="space-y-4">
		<h2 id="metrics-summary-title" class="text-xl font-bold">Resumen</h2>
		<div
			class="grid max-w-7xl items-start gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(17rem,20rem)_repeat(3,minmax(0,1fr))]"
		>
			<Card.Root class="min-h-64 border-border/60">
				<Card.Header>
					<Card.Title>Cursos completados</Card.Title>
					<Card.Description>Del total de cursos asignados</Card.Description>
				</Card.Header>
				<Card.Content class="flex flex-1 items-center justify-center">
					<div
						role="img"
						aria-label={`${metrics.summary.completed} de ${metrics.summary.assigned} cursos completados`}
						class="grid size-36 place-items-center rounded-full p-3"
						style={`background: conic-gradient(var(--primary) 0 ${completionRate}%, var(--surface-container-highest) ${completionRate}% 100%)`}
					>
						<div class="grid size-full place-content-center rounded-full bg-card text-center">
							<span class="text-3xl font-bold">{completionRate}%</span>
							<span class="text-sm text-muted-foreground">
								{metrics.summary.completed} de {metrics.summary.assigned}
							</span>
						</div>
					</div>
				</Card.Content>
			</Card.Root>

			{#each summaryCards as item (item.label)}
				<Card.Root class="min-h-40 border-border/60">
					<Card.Header class="flex flex-row items-start justify-between gap-3">
						<Card.Title>{item.label}</Card.Title>
						<span
							class="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"
						>
							<item.icon class="size-5" aria-hidden="true" />
						</span>
					</Card.Header>
					<Card.Content class="mt-auto">
						<p class="text-4xl font-bold">{item.value}</p>
					</Card.Content>
				</Card.Root>
			{/each}
		</div>
	</section>

	<section aria-labelledby="course-progress-title" class="space-y-4">
		<div>
			<h2 id="course-progress-title" class="text-xl font-bold">Avance por curso</h2>
			<p class="mt-1 text-sm text-muted-foreground">
				Revisa los módulos completados y la fecha límite de cada curso.
			</p>
		</div>
		{#if metrics.courses.length === 0}
			<div class="rounded-xl border border-dashed border-border bg-card px-6 py-10 text-center">
				<p class="font-semibold">Aún no tienes cursos asignados</p>
				<p class="mt-2 text-sm text-muted-foreground">
					Cuando se te asigne un curso, su avance aparecerá aquí.
				</p>
			</div>
		{:else}
			<ul class="grid gap-4 lg:grid-cols-2">
				{#each metrics.courses as course (course.assignmentId)}
					<li>
						<Card.Root class="h-full border-border/60">
							<Card.Header>
								<div class="flex flex-wrap items-start justify-between gap-3">
									<Card.Title>{course.title}</Card.Title>
									<span
										class={`rounded-full px-3 py-1 text-xs font-semibold ${stateColors[course.state]}`}
									>
										{stateLabels[course.state]}
									</span>
								</div>
							</Card.Header>
							<Card.Content class="space-y-4">
								<div class="space-y-2">
									<div class="flex flex-wrap items-center justify-between gap-2 text-sm">
										<span>
											Módulos completados: {course.completedModules} de {course.totalModules}
										</span>
										<span class="font-bold">{course.progressPercentage}%</span>
									</div>
									<progress
										class="course-progress"
										value={course.progressPercentage}
										max="100"
										aria-label={`Avance de ${course.title}`}
									>
										{course.progressPercentage}%
									</progress>
								</div>
								<p class="text-sm text-muted-foreground">
									Fecha límite: {formatDate(course.dueAt)}
								</p>
							</Card.Content>
						</Card.Root>
					</li>
				{/each}
			</ul>
		{/if}
	</section>
</div>

<style>
	.course-progress {
		display: block;
		width: 100%;
		height: 0.5rem;
		overflow: hidden;
		appearance: none;
		border: 0;
		border-radius: 999px;
		background: var(--surface-container-highest);
	}

	.course-progress::-webkit-progress-bar {
		border-radius: 999px;
		background: var(--surface-container-highest);
	}

	.course-progress::-webkit-progress-value {
		border-radius: 999px;
		background: var(--primary);
	}

	.course-progress::-moz-progress-bar {
		border-radius: 999px;
		background: var(--primary);
	}
</style>
