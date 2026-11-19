<script lang="ts">
	import * as Dialog from '#lib/components/ui/dialog/index.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import XIcon from '@lucide/svelte/icons/x';
	import { addMembersToTeam } from '#lib/services/team-management.ts';
	import type { WorkspaceMember } from '#lib/types/workspace-members.ts';
	import type { WorkspaceTeam } from '#lib/types/team-management.ts';

	let {
		open = $bindable(false),
		team,
		members,
		endpoint,
		onadded
	}: {
		open?: boolean;
		team: WorkspaceTeam;
		members: WorkspaceMember[];
		endpoint: string;
		onadded: (teamId: string, memberIds: string[]) => void;
	} = $props();

	let selectedIds = $state<string[]>([]);
	let submitting = $state(false);
	let feedback = $state('');

	const availableCollaborators = $derived(
		members
			.filter(
				(member) =>
					member.active &&
					member.role === 'collaborator' &&
					!team.members.some((existing) => existing.id === member.id)
			)
			.toSorted((a, b) => a.name.localeCompare(b.name, 'es'))
	);

	$effect(() => {
		if (open) {
			selectedIds = [];
			feedback = '';
		}
	});

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (submitting) return;

		if (selectedIds.length === 0) {
			feedback = 'Selecciona al menos un colaborador.';
			return;
		}

		submitting = true;
		feedback = '';

		try {
			const result = await addMembersToTeam({ teamId: team.id, membersIds: selectedIds }, endpoint);

			if (result.status === 'error') {
				feedback = result.message;
				return;
			}

			onadded(team.id, [...selectedIds]);
			open = false;
		} catch {
			feedback = 'No pudimos agregar integrantes. Inténtalo nuevamente.';
		} finally {
			submitting = false;
		}
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Content
		showCloseButton={false}
		class="max-h-[90dvh] gap-0 overflow-y-auto p-0 sm:max-w-2xl"
		onEscapeKeydown={(event) => {
			if (submitting) event.preventDefault();
		}}
		onInteractOutside={(event) => {
			if (submitting) event.preventDefault();
		}}
	>
		<div class="relative border-b border-border/60 px-6 py-6 sm:px-8">
			<Dialog.Header class="pr-10 text-left">
				<Dialog.Title class="text-xl font-bold">Agregar integrantes a {team.name}</Dialog.Title>
				<Dialog.Description class="mt-2">
					Selecciona colaboradores de este workspace que todavía no pertenecen al equipo.
				</Dialog.Description>
			</Dialog.Header>

			<button
				type="button"
				class="absolute top-5 right-5 inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
				aria-label="Cerrar formulario"
				disabled={submitting}
				onclick={() => (open = false)}
			>
				<XIcon class="size-5" aria-hidden="true" />
			</button>
		</div>

		<form onsubmit={submit}>
			<div class="space-y-6 px-6 py-7 sm:px-8">
				<fieldset class="space-y-3" disabled={submitting}>
					<legend class="mb-2 text-sm font-medium">Colaboradores disponibles</legend>

					{#if availableCollaborators.length === 0}
						<p class="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
							No hay colaboradores activos disponibles para agregar a este equipo.
						</p>
					{:else}
						<div class="max-h-60 space-y-2 overflow-y-auto rounded-xl border border-border/70 p-3">
							{#each availableCollaborators as collaborator (collaborator.id)}
								<label class="flex cursor-pointer items-center gap-3 rounded-lg p-2 hover:bg-muted">
									<input
										type="checkbox"
										name="membersIds"
										value={collaborator.id}
										bind:group={selectedIds}
										class="size-4 shrink-0 accent-primary"
									/>
									<span class="min-w-0">
										<span class="block font-medium">{collaborator.name}</span>
										<span class="block text-sm text-muted-foreground">
											{collaborator.rut}
										</span>
									</span>
								</label>
							{/each}
						</div>

						<p class="text-sm text-muted-foreground" aria-live="polite">
							{selectedIds.length}
							{selectedIds.length === 1 ? 'persona seleccionada' : 'personas seleccionadas'}
						</p>
					{/if}
				</fieldset>

				<p class="text-sm text-muted-foreground">
					Agregar integrantes no les asigna automáticamente los cursos que el equipo recibió antes.
					Si corresponde, asígnalos desde Cursos.
				</p>

				{#if feedback}
					<p role="alert" class="text-sm text-destructive">{feedback}</p>
				{/if}
			</div>

			<div
				class="flex flex-col-reverse gap-3 border-t border-border/60 bg-muted/20 px-6 py-5 sm:flex-row sm:justify-end sm:px-8"
			>
				<Button
					type="button"
					variant="secondary"
					disabled={submitting}
					onclick={() => (open = false)}
				>
					Cancelar
				</Button>
				<Button type="submit" disabled={submitting || availableCollaborators.length === 0}>
					{submitting ? 'Agregando…' : 'Agregar integrantes'}
				</Button>
			</div>
		</form>
	</Dialog.Content>
</Dialog.Root>
