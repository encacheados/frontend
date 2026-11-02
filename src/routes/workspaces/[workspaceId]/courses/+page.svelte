<script lang="ts">
	import type { PageProps } from './$types';
	import { resolve } from '$app/paths';
	import * as Card from '#lib/components/ui/card/index.ts';
	import CreateCourseDialog from '#lib/components/admin/CreateCourseDialog.svelte';
	import type {
		CourseStatus,
		CreateCourseResponse,
		WorkspaceCourse
	} from '#lib/types/course-management.ts';

	let { data, params }: PageProps = $props();
	const managementEndpoint = $derived(
		resolve('/workspaces/[workspaceId]/courses/manage', { workspaceId: params.workspaceId })
	);

	let createdCourses = $state<WorkspaceCourse[]>([]);
	let successMessage = $state('');

	const courses = $derived(
		[...data.courseList.courses, ...createdCourses].sort((a, b) =>
			a.title.localeCompare(b.title, 'es')
		)
	);

	const availableCourses = $derived(courses.filter((course) => course.status !== 'retired'));

	function handleCourseCreated(course: CreateCourseResponse) {
		createdCourses = [...createdCourses, { ...course, status: 'draft', instructor: null }];

		successMessage = `El curso "${course.title}" fue creado correctamente.`;
	}

	const statusLabels: Record<CourseStatus, string> = {
		draft: 'Borrador',
		published: 'Publicado',
		retired: 'Retirado'
	};
</script>

<svelte:head>
	<title>Cursos | Trace</title>
</svelte:head>

<section class="space-y-6">
	<header class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-bold">Cursos</h1>
			<p class="mt-2 text-muted-foreground">
				Consulta los cursos y sus instructores en este espacio de trabajo.
			</p>
		</div>

		<div class="flex flex-wrap items-center gap-3">
			<a
				href={resolve('/workspaces/[workspaceId]/courses/assign', {
					workspaceId: params.workspaceId
				})}
				class="inline-flex items-center justify-center rounded-lg border border-primary px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/5"
			>
				Asignar curso
			</a>

			<CreateCourseDialog endpoint={managementEndpoint} oncreated={handleCourseCreated} />
		</div>
	</header>

	<div role="status" aria-live="polite" aria-atomic="true">
		{#if successMessage}
			<p class="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm">
				{successMessage}
			</p>
		{/if}
	</div>

	<Card.Root>
		<Card.Header>
			<Card.Title>Cursos disponibles</Card.Title>
			<Card.Description>
				{availableCourses.length}
				{availableCourses.length === 1 ? 'curso disponible' : 'cursos disponibles'}
			</Card.Description>
		</Card.Header>

		<Card.Content>
			{#if availableCourses.length === 0}
				<div class="rounded-xl border border-dashed p-8 text-center">
					<p class="font-medium">Todavía no hay cursos disponibles</p>
					<p class="mt-2 text-sm text-muted-foreground">Los cursos que crees aparecerán aquí.</p>
				</div>
			{:else}
				<div class="overflow-x-auto">
					<table class="w-full text-left text-sm">
						<caption class="sr-only">
							Cursos disponibles del workspace, su estado e instructor.
						</caption>

						<thead class="border-b text-muted-foreground">
							<tr>
								<th scope="col" class="px-4 py-3 font-medium">Curso</th>
								<th scope="col" class="px-4 py-3 font-medium">Estado</th>
								<th scope="col" class="px-4 py-3 font-medium">Instructor</th>
							</tr>
						</thead>

						<tbody>
							{#each availableCourses as course (course.id)}
								<tr class="border-b last:border-0">
									<th scope="row" class="px-4 py-4 font-medium">
										{course.title}
									</th>
									<td class="px-4 py-4">
										<span class="inline-flex rounded-full bg-muted px-3 py-1 text-xs font-medium">
											{statusLabels[course.status]}
										</span>
									</td>
									<td class="px-4 py-4">
										{#if course.instructor}
											<span>{course.instructor.name}</span>
											{#if course.instructor.status === 'inactive'}
												<span class="ml-1 text-xs text-muted-foreground">(Inactivo)</span>
											{/if}
										{:else}
											<span class="text-muted-foreground">Sin asignar</span>
										{/if}
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</Card.Content>
	</Card.Root>
</section>
