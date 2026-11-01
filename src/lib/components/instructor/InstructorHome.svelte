<script lang="ts">
	import type { InstructorCourse } from '#lib/types/instructor-home.ts';
	import InstructorCourseCard from '#lib/components/instructor/InstructorCourseCard.svelte';

	let {
		userName,
		workspaceId,
		courses
	}: {
		userName: string;
		workspaceId: string;
		courses: InstructorCourse[];
	} = $props();
</script>

<h1 class="text-2xl">Hola, {userName}</h1>
<p class="mt-2 text-muted-foreground">Este es tu espacio de creación de cursos.</p>

<section class="mt-8" aria-labelledby="instructor-courses-title">
	<h2 id="instructor-courses-title" class="text-xl font-bold">Mis cursos</h2>

	<p class="mt-2 text-sm text-muted-foreground">
		Revisa los cursos que tienes asignados para preparar.
	</p>

	{#if courses.length === 0}
		<p class="mt-6 text-muted-foreground">
			Aún no tienes cursos asignados en este espacio de trabajo.
		</p>
	{:else}
		<div class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
			{#each courses as course (course.courseId)}
				<InstructorCourseCard {course} {workspaceId} />
			{/each}
		</div>
	{/if}
</section>
