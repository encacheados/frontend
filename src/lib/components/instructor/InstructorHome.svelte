<script lang="ts">
	import type { InstructorCourse } from '#lib/types/instructor-home.js';
	import InstructorCourseCard from '#lib/components/instructor/InstructorCourseCard.svelte';

	let {
		userName,
		courses
	}: {
		userName: string;
		courses: InstructorCourse[];
	} = $props();
</script>

<h1 class="text-2xl">Bienvenido, {userName}</h1>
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
				<InstructorCourseCard {course} />
			{/each}
		</div>
	{/if}
</section>
