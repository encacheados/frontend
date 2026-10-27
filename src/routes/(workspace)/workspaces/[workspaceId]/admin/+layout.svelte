<script lang="ts">
	import type { LayoutProps } from './$types';
	import WorkspaceShell from '#lib/components/layout/WorkspaceShell.svelte';
	import { getAdminNavigation } from '#lib/config/navigation/admin.js';

	let { data, children }: LayoutProps = $props();
	const navigation = $derived(getAdminNavigation(data.workspaceContext.workspace.id));
</script>

<WorkspaceShell items={navigation} workspaceName={data.workspaceContext.workspace.name}>
	{@render children()}
</WorkspaceShell>
