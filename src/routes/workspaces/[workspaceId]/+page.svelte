<script lang="ts">
	import type { PageProps } from './$types';
	import AdminHome from '#lib/components/admin/AdminHome.svelte';
	import CollaboratorHome from '#lib/components/collaborator/CollaboratorHome.svelte';
	import InstructorHome from '#lib/components/instructor/InstructorHome.svelte';

	let { data }: PageProps = $props();
</script>

{#if data.home.role === 'admin'}
	<AdminHome
		userName={data.workspaceContext.user.name}
		summary={data.home.summary}
		deadlines={data.home.deadlines}
		teamCompliance={data.home.teamCompliance}
	/>
{:else if data.home.role === 'collaborator'}
	<CollaboratorHome userName={data.workspaceContext.user.name} courses={data.home.courses} />
{:else if data.home.role === 'instructor'}
	<InstructorHome
		userName={data.workspaceContext.user.name}
		workspaceId={data.workspaceContext.workspace.id}
		courses={data.home.courses}
	/>
{/if}
