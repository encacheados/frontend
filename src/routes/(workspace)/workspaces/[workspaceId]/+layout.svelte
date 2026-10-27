<script lang="ts">
	import type { LayoutProps } from './$types';
	import WorkspaceShell from '#lib/components/layout/WorkspaceShell.svelte';
	import { getAdminNavigation } from '#lib/config/navigation/admin.js';
	import { getCollaboratorNavigation } from '#lib/config/navigation/collaborator.js';
	import { getInstructorNavigation } from '#lib/config/navigation/instructor.js';

	let { data, children }: LayoutProps = $props();

	const navigationByRole = {
		admin: getAdminNavigation,
		collaborator: getCollaboratorNavigation,
		instructor: getInstructorNavigation
	};

	const navigation = $derived(
		navigationByRole[data.workspaceContext.role](data.workspaceContext.workspace.id)
	);
</script>

<WorkspaceShell items={navigation} workspaceName={data.workspaceContext.workspace.name}>
	{@render children()}
</WorkspaceShell>
