<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';
	import * as Card from '#lib/components/ui/card/index.ts';
	import type { WorkspaceMember } from '#lib/types/workspace-members.ts';
	import AddWorkspaceMemberDialog from '#lib/components/admin/AddWorkspaceMemberDialog.svelte';
	import DeactivateWorkspaceMemberDialog from '#lib/components/admin/DeactivateWorkspaceMemberDialog.svelte';
	import * as Tabs from '#lib/components/ui/tabs/index.ts';
	import WorkspaceTeamsPanel from '#lib/components/admin/WorkspaceTeamsPanel.svelte';

	let { data, params }: PageProps = $props();
	const managementEndpoint = $derived(
		resolve('/workspaces/[workspaceId]/courses/manage', { workspaceId: params.workspaceId })
	);

	const addMembersEndpoint = $derived(
		resolve('/workspaces/[workspaceId]/members/teams/assign-members', {
			workspaceId: params.workspaceId
		})
	);
	const removeMembersEndpoint = $derived(
		resolve('/workspaces/[workspaceId]/members/teams/remove-members', {
			workspaceId: params.workspaceId
		})
	);
	const deactivateEndpoint = $derived(
		resolve('/workspaces/[workspaceId]/members/deactivate', { workspaceId: params.workspaceId })
	);

	let addedMembers = $state<WorkspaceMember[]>([]);
	let deactivatedIds = $state<string[]>([]);
	let successMessage = $state('');

	const members = $derived(
		[
			...data.members.map(
				(existing) => addedMembers.find((added) => added.id === existing.id) ?? existing
			),
			...addedMembers.filter((added) => !data.members.some((existing) => existing.id === added.id))
		].map((member) => (deactivatedIds.includes(member.id) ? { ...member, active: false } : member))
	);

	const activeMembers = $derived(members.filter((member) => member.active));

	function handleMemberAssigned(member: WorkspaceMember) {
		deactivatedIds = deactivatedIds.filter((id) => id !== member.id);
		addedMembers = [...addedMembers.filter((existing) => existing.id !== member.id), member];

		successMessage = `${member.name} fue agregado al workspace correctamente.`;
	}

	function handleMemberDeactivated(userId: string) {
		deactivatedIds = [...deactivatedIds, userId];
		const member = members.find((person) => person.id === userId);
		successMessage = `${member?.name ?? 'La persona'} fue retirada del workspace.`;
	}

	const roleLabels = {
		admin: 'Administrador',
		collaborator: 'Colaborador',
		instructor: 'Instructor',
		auditor: 'Auditor'
	};
</script>

<svelte:head>
	<title>Gestión de usuarios | Trace</title>
</svelte:head>

<section class="space-y-6">
	<header class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-bold">Gestión de usuarios</h1>
			<p class="mt-2 text-muted-foreground">
				Consulta las personas que forman parte de este espacio de trabajo.
			</p>
		</div>
	</header>

	<Tabs.Root value="people" orientation="horizontal" class="flex-col gap-6">
		<Tabs.List
			aria-label="Gestión de usuarios"
			class="h-auto! w-full justify-start gap-6 rounded-none border-b border-border bg-transparent p-0"
		>
			<Tabs.Trigger
				value="people"
				class="h-auto flex-none rounded-none border-0 border-b-2 border-transparent px-2 py-4 text-sm font-medium shadow-none! hover:text-primary aria-selected:border-primary! aria-selected:bg-transparent! aria-selected:text-primary!"
			>
				Personas
			</Tabs.Trigger>

			<Tabs.Trigger
				value="teams"
				class="h-auto flex-none rounded-none border-0 border-b-2 border-transparent px-2 py-4 text-sm font-medium shadow-none! hover:text-primary aria-selected:border-primary! aria-selected:bg-transparent! aria-selected:text-primary!"
			>
				Equipos
			</Tabs.Trigger>
		</Tabs.List>

		<Tabs.Content value="people" class="space-y-4">
			<div class="flex justify-end">
				<AddWorkspaceMemberDialog
					workspaceId={params.workspaceId}
					workspaceName={data.workspaceContext.workspace.name}
					{members}
					onassigned={handleMemberAssigned}
				/>
			</div>

			<div role="status" aria-live="polite" aria-atomic="true">
				{#if successMessage}
					<p class="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm">
						{successMessage}
					</p>
				{/if}
			</div>
			<Card.Root class="border-border/60">
				<Card.Header>
					<Card.Title>Miembros activos</Card.Title>
					<Card.Description>
						{activeMembers.length}
						{activeMembers.length === 1
							? 'persona en este workspace'
							: 'personas en este workspace'}
					</Card.Description>
				</Card.Header>

				<Card.Content>
					{#if activeMembers.length === 0}
						<div class="rounded-lg border border-dashed border-border px-6 py-10 text-center">
							<p class="font-semibold">Todavía no hay miembros activos</p>
							<p class="mt-2 text-sm text-muted-foreground">
								Agrega personas registradas en Trace mediante su RUT.
							</p>
						</div>
					{:else}
						<div class="overflow-x-auto">
							<table class="w-full text-left text-sm">
								<caption class="sr-only"> Miembros activos del workspace y sus roles </caption>
								<thead class="border-b border-border bg-muted/80">
									<tr>
										<th scope="col" class="px-4 py-3 font-semibold">Nombre</th>
										<th scope="col" class="px-4 py-3 font-semibold">RUT</th>
										<th scope="col" class="px-4 py-3 font-semibold">Rol</th>
										<th scope="col" class="px-4 py-3 text-right font-semibold">Acciones</th>
									</tr>
								</thead>
								<tbody class="divide-y divide-border">
									{#each activeMembers as member (member.id)}
										<tr class="transition-colors hover:bg-muted/30">
											<td class="px-4 py-4 font-medium">{member.name}</td>
											<td class="whitespace-nowrap px-4 py-4 text-muted-foreground">
												{member.rut}
											</td>
											<td class="px-4 py-4">
												<span
													class="inline-flex whitespace-nowrap rounded-full bg-muted px-3 py-1 text-xs font-medium"
												>
													{roleLabels[member.role]}
												</span>
											</td>
											<td class="px-4 py-3 text-right">
												{#if member.id !== data.workspaceContext.user.id}
													<DeactivateWorkspaceMemberDialog
														{member}
														endpoint={deactivateEndpoint}
														ondeactivated={handleMemberDeactivated}
													/>
												{/if}
											</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					{/if}
				</Card.Content>
			</Card.Root>
		</Tabs.Content>

		<Tabs.Content value="teams">
			<WorkspaceTeamsPanel
				endpoint={managementEndpoint}
				{addMembersEndpoint}
				{removeMembersEndpoint}
				initialTeams={data.teamList.teams}
				{members}
			/>
		</Tabs.Content>
	</Tabs.Root>
</section>
