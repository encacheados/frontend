<script lang="ts">
	import type { PageProps } from './$types';
	import * as Card from '#lib/components/ui/card/index.ts';
	import type { WorkspaceMember } from '#lib/types/workspace-members.ts';
	import AddWorkspaceMemberDialog from '#lib/components/admin/AddWorkspaceMemberDialog.svelte';

	let { data, params }: PageProps = $props();

	let addedMembers = $state<WorkspaceMember[]>([]);
	let successMessage = $state('');

	const members = $derived([
		...data.members.map(
			(existing) => addedMembers.find((added) => added.id === existing.id) ?? existing
		),
		...addedMembers.filter((added) => !data.members.some((existing) => existing.id === added.id))
	]);

	const activeMembers = $derived(members.filter((member) => member.active));

	function handleMemberAssigned(member: WorkspaceMember) {
		addedMembers = [...addedMembers.filter((existing) => existing.id !== member.id), member];

		successMessage = `${member.name} fue agregado al workspace correctamente.`;
	}

	const roleLabels = {
		admin: 'Administrador',
		collaborator: 'Colaborador',
		instructor: 'Instructor'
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

		<AddWorkspaceMemberDialog
			workspaceId={params.workspaceId}
			workspaceName={data.workspaceContext.workspace.name}
			{members}
			onassigned={handleMemberAssigned}
		/>
	</header>

	<div role="status" aria-live="polite" aria-atomic="true">
		{#if successMessage}
			<p class="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm">
				{successMessage}
			</p>
		{/if}
	</div>

	<Card.Root>
		<Card.Header>
			<Card.Title>Miembros activos</Card.Title>
			<Card.Description>
				{activeMembers.length}
				{activeMembers.length === 1 ? 'persona en este workspace' : 'personas en este workspace'}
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
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</Card.Content>
	</Card.Root>
</section>
