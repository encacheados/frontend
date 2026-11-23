<script lang="ts">
	import type { PageProps } from './$types';
	import AdminHome from '#lib/components/admin/AdminHome.svelte';
	import CollaboratorHome from '#lib/components/collaborator/CollaboratorHome.svelte';
	import InstructorHome from '#lib/components/instructor/InstructorHome.svelte';
	import AuditorHome from '#lib/components/auditor/AuditorHome.svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { SvelteURLSearchParams } from 'svelte/reactivity';

	let { data }: PageProps = $props();
</script>

{#if data.home.role === 'admin'}
	<AdminHome
		userName={data.workspaceContext.user.name}
		summary={data.home.summary}
		deadlines={data.home.deadlines}
		calendarMonth={data.home.calendarMonth}
		onCalendarMonthChange={(month) => {
			const searchParams = new SvelteURLSearchParams(page.url.searchParams.toString());
			searchParams.set('month', month);

			void goto(
				resolve(`/workspaces/[workspaceId]?${searchParams}${page.url.hash}`, {
					workspaceId: data.workspaceContext.workspace.id
				}),
				{ reset: false, replace: true }
			);
		}}
		teamCompliance={data.home.teamCompliance}
	/>
{:else if data.home.role === 'collaborator'}
	<CollaboratorHome
		userName={data.workspaceContext.user.name}
		workspaceId={data.workspaceContext.workspace.id}
		courses={data.home.courses}
	/>
{:else if data.home.role === 'instructor'}
	<InstructorHome
		userName={data.workspaceContext.user.name}
		workspaceId={data.workspaceContext.workspace.id}
		courses={data.home.courses}
	/>
{:else if data.home.role === 'auditor'}
	<AuditorHome
		userName={data.workspaceContext.user.name}
		workspaceId={data.workspaceContext.workspace.id}
		audits={data.home.audits}
		detail={data.home.detail}
	/>
{/if}
