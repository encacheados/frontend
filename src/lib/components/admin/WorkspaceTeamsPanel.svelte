<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.ts';
	import CreateTeamDialog from './CreateTeamDialog.svelte';
	import TeamActionsMenu from './TeamActionsMenu.svelte';
	import type { WorkspaceMember } from '#lib/types/workspace-members.ts';
	import type { CreateTeamResponse, WorkspaceTeam } from '#lib/types/team-management.ts';

	let {
		endpoint,
		addMembersEndpoint,
		removeMembersEndpoint,
		initialTeams,
		members
	}: {
		endpoint: string;
		addMembersEndpoint: string;
		removeMembersEndpoint: string;
		initialTeams: WorkspaceTeam[];
		members: WorkspaceMember[];
	} = $props();

	let createdTeams = $state<WorkspaceTeam[]>([]);
	let addedMemberIds = $state<Record<string, string[]>>({});
	let removedMemberIds = $state<Record<string, string[]>>({});
	let successMessage = $state('');

	const teams = $derived(
		Array.from(
			new Map([...createdTeams, ...initialTeams].map((team) => [team.id, team] as const)).values()
		)
			.map((team) => {
				const ids = addedMemberIds[team.id] ?? [];
				const currentMembers = team.members
					.filter((member) => !(removedMemberIds[team.id] ?? []).includes(member.id))
					.map((member) => ({
						...member,
						status:
							members.find((person) => person.id === member.id)?.active === false
								? ('inactive' as const)
								: member.status
					}));
				const newMembers = members
					.filter(
						(member) =>
							ids.includes(member.id) &&
							!currentMembers.some((existing) => existing.id === member.id)
					)
					.map((member) => ({
						id: member.id,
						name: member.name,
						status: 'active' as const
					}));

				return { ...team, members: [...currentMembers, ...newMembers] };
			})
			.toSorted((a, b) => a.name.localeCompare(b.name, 'es'))
	);

	function handleTeamCreated(team: CreateTeamResponse) {
		const selectedMembers = members
			.filter((member) => team.members.includes(member.id))
			.map((member) => ({
				id: member.id,
				name: member.name,
				status: member.active ? ('active' as const) : ('inactive' as const)
			}));

		createdTeams = [...createdTeams, { id: team.id, name: team.name, members: selectedMembers }];
		successMessage = `El equipo "${team.name}" fue creado correctamente.`;
	}

	function handleMembersAdded(teamId: string, memberIds: string[]) {
		removedMemberIds = {
			...removedMemberIds,
			[teamId]: (removedMemberIds[teamId] ?? []).filter((id) => !memberIds.includes(id))
		};
		addedMemberIds = {
			...addedMemberIds,
			[teamId]: [...new Set([...(addedMemberIds[teamId] ?? []), ...memberIds])]
		};

		successMessage = `${memberIds.length} ${
			memberIds.length === 1 ? 'integrante agregado' : 'integrantes agregados'
		} correctamente.`;
	}

	function handleMembersRemoved(teamId: string, memberIds: string[]) {
		removedMemberIds = {
			...removedMemberIds,
			[teamId]: [...new Set([...(removedMemberIds[teamId] ?? []), ...memberIds])]
		};
		addedMemberIds = {
			...addedMemberIds,
			[teamId]: (addedMemberIds[teamId] ?? []).filter((id) => !memberIds.includes(id))
		};
		successMessage = `${memberIds.length} ${
			memberIds.length === 1 ? 'integrante retirado' : 'integrantes retirados'
		} correctamente.`;
	}
</script>

<div class="space-y-4">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
		<p class="text-sm text-muted-foreground">
			Organiza a los colaboradores para asignarles cursos por equipo.
		</p>
		<CreateTeamDialog {endpoint} {members} oncreated={handleTeamCreated} />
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
			<Card.Title>Equipos del workspace</Card.Title>
			<Card.Description>
				{teams.length}
				{teams.length === 1 ? 'equipo disponible' : 'equipos disponibles'}
			</Card.Description>
		</Card.Header>

		<Card.Content>
			{#if teams.length === 0}
				<div class="rounded-xl border border-dashed p-8 text-center">
					<p class="font-medium">Todavía no hay equipos</p>
					<p class="mt-2 text-sm text-muted-foreground">
						Crea un equipo y selecciona sus colaboradores.
					</p>
				</div>
			{:else}
				<div class="overflow-x-auto">
					<table class="w-full min-w-[36rem] text-left text-sm">
						<caption class="sr-only">
							Equipos del workspace, sus integrantes y acciones disponibles
						</caption>
						<thead class="border-b border-border bg-muted/80">
							<tr>
								<th scope="col" class="px-4 py-3 font-semibold">Equipo</th>
								<th scope="col" class="px-4 py-3 font-semibold">Integrantes</th>
								<th scope="col" class="px-4 py-3 text-right font-semibold">Acciones</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-border">
							{#each teams as team (team.id)}
								{@const activeCount = team.members.filter(
									(member) => member.status === 'active'
								).length}
								<tr>
									<th scope="row" class="px-4 py-4 align-top font-medium">
										{team.name}
									</th>
									<td class="px-4 py-4">
										<p class="text-muted-foreground">
											{activeCount}
											{activeCount === 1 ? 'integrante activo' : 'integrantes activos'}
										</p>

										{#if team.members.length > 0}
											<ul
												class="mt-2 flex flex-wrap gap-2"
												aria-label={`Integrantes de ${team.name}`}
											>
												{#each team.members as member (member.id)}
													<li class="rounded-full bg-muted px-3 py-1 text-xs">
														{member.name}
														{member.status === 'inactive' ? ' (Inactivo)' : ''}
													</li>
												{/each}
											</ul>
										{/if}
									</td>
									<td class="px-4 py-3 text-right align-top">
										<TeamActionsMenu
											{team}
											{members}
											endpoint={addMembersEndpoint}
											removeEndpoint={removeMembersEndpoint}
											onadded={handleMembersAdded}
											onremoved={handleMembersRemoved}
										/>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</Card.Content>
	</Card.Root>
</div>
