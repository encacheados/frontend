<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.js';
	import Button from '#lib/components/ui/Button.svelte';
	import type { InstructorCourse } from '#lib/types/instructor-home.js';

	let { course }: { course: InstructorCourse } = $props();

	const isPublished = $derived(course.status === 'published');
</script>

<Card.Root
	class="h-full gap-4 border-t-8"
	style="border-top-color: var(--primary-container)"
>
	<Card.Header>
		<p class="text-sm text-muted-foreground">
			{isPublished ? 'Publicado' : 'En preparación'}
		</p>

		<Card.Title>{course.title}</Card.Title>
	</Card.Header>

	<Card.Content class="flex flex-1 flex-col gap-6">
		<p class="text-sm text-muted-foreground">
			{isPublished
				? 'El curso está publicado y ya no admite modificaciones.'
				: 'Prepara la información, los materiales y la evaluación de este curso.'}
		</p>

		<div class="mt-auto">
			<Button disabled class="w-full">
				{isPublished ? 'Curso publicado' : 'Preparar curso'}
			</Button>
		</div>
	</Card.Content>
</Card.Root>