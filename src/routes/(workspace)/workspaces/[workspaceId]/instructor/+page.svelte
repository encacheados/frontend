<script lang="ts">
	import type { PageProps } from './$types';
	import InstructorCourseCard from '#lib/components/instructor/InstructorCourseCard.svelte';

	let { data }: PageProps = $props();
</script>

<h1 class="text-2xl">Bienvenido, {data.instructorHome.user.name}</h1>
<p class="mt-2 text-muted-foreground">
	Este es tu espacio de creación de cursos.
</p>

<section class="mt-8" aria-labelledby="instructor-courses-title">
	<h2 id="instructor-courses-title" class="text-xl font-bold">
		Mis cursos
	</h2>

	<p class="mt-2 text-sm text-muted-foreground">
		Revisa los cursos que tienes asignados para preparar.
		El acceso al editor estará disponible próximamente.
	</p>

	{#if data.instructorHome.courses.length === 0}
		<p class="mt-6 text-muted-foreground">
			Aún no tienes cursos asignados en este espacio de trabajo.
		</p>
	{:else}
		<div class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
			{#each data.instructorHome.courses as course (course.courseId)}
				<InstructorCourseCard {course} />
			{/each}
		</div>
	{/if}
</section>