<script lang="ts">
	import type { PageProps } from './$types';
	import AdminHome from '#lib/components/admin/AdminHome.svelte';
	import CollaboratorHome from '#lib/components/collaborator/CollaboratorHome.svelte';
	import InstructorHome from '#lib/components/instructor/InstructorHome.svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';

	let { data }: PageProps = $props();
</script>

{#if data.home.role === 'admin'}
	<AdminHome
		userName={data.workspaceContext.user.name}
		summary={data.home.summary}
		deadlines={data.home.deadlines}
		calendarMonth={data.home.calendarMonth}
		onCalendarMonthChange={(month) => {
			const url = new URL(page.url.href);
			url.searchParams.set('month', month);
			void goto(url, { reset: false, replace: true });
		}}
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
