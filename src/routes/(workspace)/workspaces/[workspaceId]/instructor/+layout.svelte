<script lang="ts">
	import type { LayoutProps } from './$types';
	import WorkspaceShell from '#lib/components/layout/WorkspaceShell.svelte';
	import { getInstructorNavigation } from '#lib/config/navigation/instructor.js';

	let { data, children }: LayoutProps = $props();

	const navigation = $derived(
		getInstructorNavigation(data.instructorHome.workspace.id)
	);
</script>

<WorkspaceShell
	items={navigation}
	workspaceName={data.instructorHome.workspace.name}
>
	{@render children()}
</WorkspaceShell>