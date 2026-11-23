<script lang="ts">
	import type { AssignedCourse } from '#lib/types/collaborator-home.ts';
	import AssignedCourseCard from '#lib/components/collaborator/AssignedCourseCard.svelte';
	let {
		userName,
		courses,
		workspaceId
	}: {
		userName: string;
		courses: AssignedCourse[];
		workspaceId: string;
	} = $props();
</script>

<h1 class="text-2xl">Hola, {userName}</h1>
<p class="mt-2 text-muted-foreground">Este es tu espacio de capacitación.</p>

<section class="mt-8" aria-labelledby="assigned-courses-title">
	<h2 id="assigned-courses-title" class="text-xl font-bold">Mis cursos</h2>

	<p class="mt-2 text-sm text-muted-foreground">
		Revisa el avance y los plazos de tus cursos asignados.
	</p>

	{#if courses.length === 0}
		<p class="mt-6 text-muted-foreground">
			Aún no tienes cursos asignados en este espacio de trabajo.
		</p>
	{:else}
		<div class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
			{#each courses as course (course.assignmentId)}
				<AssignedCourseCard {course} {workspaceId} />
			{/each}
		</div>
	{/if}
</section>
