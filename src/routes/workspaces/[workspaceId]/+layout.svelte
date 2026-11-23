<script lang="ts">
	import type { LayoutProps } from './$types';
	import WorkspaceShell from '#lib/components/layout/WorkspaceShell.svelte';
	import { getAdminNavigation } from '#lib/config/navigation/admin.ts';
	import { getCollaboratorNavigation } from '#lib/config/navigation/collaborator.ts';
	import { getInstructorNavigation } from '#lib/config/navigation/instructor.ts';
	import { getAuditorNavigation } from '#lib/config/navigation/auditor.ts';

	let { data, children }: LayoutProps = $props();

	const navigationByRole = {
		admin: getAdminNavigation,
		collaborator: getCollaboratorNavigation,
		instructor: getInstructorNavigation,
		auditor: getAuditorNavigation
	};

	const navigation = $derived(
		navigationByRole[data.workspaceContext.role](data.workspaceContext.workspace.id)
	);
</script>

<WorkspaceShell items={navigation} workspaceName={data.workspaceContext.workspace.name}>
	{#key data.workspaceContext.workspace.id}
		{@render children()}
	{/key}
</WorkspaceShell>
