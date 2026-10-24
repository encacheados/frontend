<script lang="ts">
	import type { LayoutProps } from './$types';
	import WorkspaceShell from '#lib/components/layout/WorkspaceShell.svelte';
	import { getCollaboratorNavigation } from '#lib/config/navigation/collaborator.js';

	let { data, children }: LayoutProps = $props();
	const navigation = $derived(getCollaboratorNavigation(data.workspaceContext.workspace.id));
</script>

<WorkspaceShell items={navigation} workspaceName={data.workspaceContext.workspace.name}>
	{@render children()}
</WorkspaceShell>
