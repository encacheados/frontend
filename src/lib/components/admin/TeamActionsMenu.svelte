<script lang="ts">
	import { DropdownMenu } from 'bits-ui';
	import EllipsisIcon from '@lucide/svelte/icons/ellipsis';
	import AddTeamMembersDialog from './AddTeamMembersDialog.svelte';
	import type { WorkspaceMember } from '#lib/types/workspace-members.ts';
	import type { WorkspaceTeam } from '#lib/types/team-management.ts';

	let {
		team,
		members,
		endpoint,
		onadded
	}: {
		team: WorkspaceTeam;
		members: WorkspaceMember[];
		endpoint: string;
		onadded: (teamId: string, memberIds: string[]) => void;
	} = $props();

	let dialogOpen = $state(false);
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger
		aria-label={`Acciones para ${team.name}`}
		class="inline-flex size-10 items-center justify-center rounded-md text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary"
	>
		<EllipsisIcon class="size-5" aria-hidden="true" />
	</DropdownMenu.Trigger>

	<DropdownMenu.Portal>
		<DropdownMenu.Content
			align="end"
			sideOffset={4}
			class="z-50 min-w-48 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md"
		>
			<DropdownMenu.Item
				onSelect={() => (dialogOpen = true)}
				class="cursor-pointer rounded-sm px-3 py-2 text-sm outline-none data-[highlighted]:bg-muted"
			>
				Agregar integrantes
			</DropdownMenu.Item>
		</DropdownMenu.Content>
	</DropdownMenu.Portal>
</DropdownMenu.Root>

<AddTeamMembersDialog bind:open={dialogOpen} {team} {members} {endpoint} {onadded} />
