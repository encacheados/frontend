<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import type { AssignedCourse } from '#lib/types/collaborator-home.ts';
	import { resolve } from '$app/paths';

	let { course, workspaceId }: { course: AssignedCourse; workspaceId: string } = $props();

	const statusLabels = {
		pending: 'Pendiente',
		in_progress: 'En progreso',
		completed: 'Completado'
	};

	const colors = [
		'var(--primary-container)',
		'var(--secondary-container)',
		'var(--surface-container-highest)',
		'var(--surface-container-low)'
	];

	const color = $derived(
		colors[
			Array.from(course.courseId).reduce((total, character) => total + character.charCodeAt(0), 0) %
				colors.length
		]
	);

	const dateFormatter = new Intl.DateTimeFormat('es-CL', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		timeZone: 'America/Santiago'
	});

	function formatDate(value: string) {
		return dateFormatter.format(new Date(value));
	}
</script>

<Card.Root class="h-full gap-4 border-t-8" style={`border-top-color: ${color}`}>
	<Card.Header>
		<p class="text-sm text-muted-foreground">
			{statusLabels[course.status]}
		</p>
		<Card.Title>{course.title}</Card.Title>
	</Card.Header>

	<Card.Content class="flex flex-1 flex-col gap-4">
		<div class="space-y-2">
			<div class="flex items-center justify-between gap-3 text-sm">
				<span>Progreso</span>
				<span class="font-bold">{course.progressPercentage}%</span>
			</div>

			<progress
				class="course-progress"
				max="100"
				value={course.progressPercentage}
				aria-label={`Avance de ${course.title}`}
			>
				{course.progressPercentage}%
			</progress>
		</div>

		<dl class="space-y-2 text-sm">
			<div class="flex flex-wrap justify-between gap-x-3">
				<dt class="text-muted-foreground">Inicio</dt>
				<dd>
					{course.startedAt ? formatDate(course.startedAt) : 'Sin iniciar'}
				</dd>
			</div>

			<div class="flex flex-wrap justify-between gap-x-3">
				<dt class="text-muted-foreground">Fecha límite</dt>
				<dd>
					{course.dueAt ? formatDate(course.dueAt) : 'Sin plazo'}
				</dd>
			</div>
		</dl>

		<div class="mt-auto pt-2">
			<a
				href={resolve('/workspaces/[workspaceId]/courses/[courseId]', {
					workspaceId,
					courseId: course.courseId
				})}
				class="block w-full"
			>
				<Button class="w-full">Ingresar al curso</Button>
			</a>
		</div>
	</Card.Content>
</Card.Root>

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
