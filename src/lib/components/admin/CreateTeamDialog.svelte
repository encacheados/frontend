<script lang="ts">
	import * as Dialog from '#lib/components/ui/dialog/index.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import XIcon from '@lucide/svelte/icons/x';
	import { createWorkspaceTeam } from '#lib/services/team-management.ts';
	import type { WorkspaceMember } from '#lib/types/workspace-members.ts';
	import type { CreateTeamResponse } from '#lib/types/team-management.ts';

	let {
		endpoint,
		members,
		oncreated
	}: {
		endpoint: string;
		members: WorkspaceMember[];
		oncreated: (team: CreateTeamResponse) => void;
	} = $props();

	let open = $state(false);
	let name = $state('');
	let selectedIds = $state<string[]>([]);
	let submitting = $state(false);
	let feedback = $state('');

	const collaborators = $derived(
		members
			.filter((member) => member.active && member.role === 'collaborator')
			.toSorted((a, b) => a.name.localeCompare(b.name, 'es'))
	);

	function startCreating() {
		name = '';
		selectedIds = [];
		feedback = '';
		open = true;
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (submitting) return;

		feedback = '';

		if (selectedIds.length === 0) {
			feedback = 'Selecciona al menos un colaborador para este equipo.';
			return;
		}

		submitting = true;

		try {
			const result = await createWorkspaceTeam({ name, membersIds: selectedIds }, endpoint);

			if (result.status === 'duplicate_name') {
				feedback = 'Ya existe un equipo con ese nombre en el workspace.';
				return;
			}

			if (result.status === 'invalid_input') {
				feedback = result.message;
				return;
			}

			oncreated(result.team);
			open = false;
		} catch {
			feedback = 'No pudimos crear el equipo. Inténtalo nuevamente.';
		} finally {
			submitting = false;
		}
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Trigger>
		{#snippet child({ props })}
			<Button {...props} onclick={startCreating}>Crear equipo</Button>
		{/snippet}
	</Dialog.Trigger>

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
				<Dialog.Title class="text-xl font-bold">Crear equipo</Dialog.Title>
				<Dialog.Description class="mt-2">
					Agrupa colaboradores de este workspace para asignarles cursos.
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
				<div class="space-y-2">
					<Label for="team-name">Nombre del equipo</Label>
					<Input
						id="team-name"
						name="name"
						bind:value={name}
						placeholder="Por ejemplo, Equipo de ventas"
						disabled={submitting}
						required
					/>
				</div>

				<fieldset class="space-y-3" disabled={submitting}>
					<legend class="mb-2 text-sm font-medium">Colaboradores</legend>

					{#if collaborators.length === 0}
						<div class="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
							No hay colaboradores activos disponibles. Agrega primero una persona al workspace con
							el rol de colaborador.
						</div>
					{:else}
						<p class="text-sm text-muted-foreground">
							Selecciona las personas que formarán parte del equipo.
						</p>

						<div class="max-h-60 space-y-2 overflow-y-auto rounded-xl border border-border/70 p-3">
							{#each collaborators as collaborator (collaborator.id)}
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

				<Button type="submit" disabled={submitting || collaborators.length === 0}>
					{submitting ? 'Creando equipo…' : 'Crear equipo'}
				</Button>
			</div>
		</form>
	</Dialog.Content>
</Dialog.Root>
