<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.ts';
	import CreateTeamDialog from './CreateTeamDialog.svelte';
	import type { WorkspaceMember } from '#lib/types/workspace-members.ts';
	import type { CreateTeamResponse, WorkspaceTeam } from '#lib/types/team-management.ts';

	let {
		endpoint,
		initialTeams,
		members
	}: {
		endpoint: string;
		initialTeams: WorkspaceTeam[];
		members: WorkspaceMember[];
	} = $props();

	let createdTeams = $state<WorkspaceTeam[]>([]);
	let successMessage = $state('');

	const teams = $derived(
		[...initialTeams, ...createdTeams].sort((a, b) => a.name.localeCompare(b.name, 'es'))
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

	<Card.Root>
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
				<ul class="divide-y divide-border">
					{#each teams as team (team.id)}
						<li class="py-4 first:pt-0 last:pb-0">
							<h2 class="font-medium">{team.name}</h2>
							<p class="mt-1 text-sm text-muted-foreground">
								{team.members.filter((member) => member.status === 'active').length}
								integrantes activos
							</p>

							{#if team.members.length > 0}
								<ul class="mt-3 flex flex-wrap gap-2" aria-label={`Integrantes de ${team.name}`}>
									{#each team.members as member (member.id)}
										<li class="rounded-full bg-muted px-3 py-1 text-xs">
											{member.name}
											{member.status === 'inactive' ? ' (Inactivo)' : ''}
										</li>
									{/each}
								</ul>
							{/if}
						</li>
					{/each}
				</ul>
			{/if}
		</Card.Content>
	</Card.Root>
</div>
