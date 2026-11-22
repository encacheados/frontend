<script lang="ts">
	import type { PageProps } from './$types';
	import InstructorCourseView from './InstructorCourseView.svelte';
	import CollaboratorCourseView from './CollaboratorCourseView.svelte';

	let { data, form }: PageProps = $props();
	$inspect(data);
</script>

{#if data.role === 'instructor'}
	<InstructorCourseView {data} {form} />
{:else}
	<CollaboratorCourseView {data} />
{/if}
