<script lang="ts">
	import type { LayoutProps } from './$types';
	import WorkspaceShell from '#lib/components/layout/WorkspaceShell.svelte';
	import { adminNavigation } from '#lib/config/navigation/admin.js';

	let { data, children }: LayoutProps = $props();
</script>

<WorkspaceShell items={adminNavigation} workspaceName={data.workspaceContext.workspace.name}>
	{@render children()}
</WorkspaceShell>
