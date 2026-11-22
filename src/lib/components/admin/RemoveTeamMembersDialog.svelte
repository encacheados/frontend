<script lang="ts">
	import * as Dialog from '#lib/components/ui/dialog/index.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import XIcon from '@lucide/svelte/icons/x';
	import { removeMembersFromTeam } from '#lib/services/team-management.ts';
	import type { WorkspaceTeam } from '#lib/types/team-management.ts';

	let {
		open = $bindable(false),
		team,
		endpoint,
		onremoved
	}: {
		open?: boolean;
		team: WorkspaceTeam;
		endpoint: string;
		onremoved: (teamId: string, memberIds: string[]) => void;
	} = $props();

	let selectedIds = $state<string[]>([]);
	let reviewing = $state(false);
	let submitting = $state(false);
	let feedback = $state('');
	const selectedMembers = $derived(
		team.members.filter((member) => selectedIds.includes(member.id))
	);

	$effect(() => {
		if (open) {
			selectedIds = [];
			reviewing = false;
			feedback = '';
		}
	});

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (submitting) return;
		if (selectedMembers.length === 0) {
			feedback = 'Selecciona al menos un integrante.';
			return;
		}
		feedback = '';
		if (!reviewing) {
			reviewing = true;
			return;
		}

		submitting = true;
		try {
			const result = await removeMembersFromTeam(
				{ teamId: team.id, membersIds: selectedMembers.map((member) => member.id) },
				endpoint
			);
			if (result.status === 'error') {
				feedback = result.message;
				return;
			}
			onremoved(
				team.id,
				selectedMembers.map((member) => member.id)
			);
			open = false;
		} catch {
			feedback = 'No pudimos quitar integrantes. Inténtalo nuevamente.';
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
				<Dialog.Title class="text-xl font-bold">Quitar integrantes de {team.name}</Dialog.Title>
				<Dialog.Description class="mt-2">
					Selecciona las personas que dejarán de pertenecer a este equipo.
				</Dialog.Description>
			</Dialog.Header>
			<button
				type="button"
				class="absolute top-5 right-5 inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
				aria-label="Cerrar formulario"
				disabled={submitting}
				onclick={() => (open = false)}
			>
				<XIcon class="size-5" aria-hidden="true" />
			</button>
		</div>

		<form onsubmit={submit}>
			<div class="space-y-5 px-6 py-7 sm:px-8">
				{#if reviewing}
					<div class="space-y-3">
						<h3 class="font-semibold">Confirma el retiro</h3>
						<p>¿Estás seguro de que quieres quitar a estas personas de {team.name}?</p>
						<ul class="list-inside list-disc rounded-xl border border-border/70 p-4">
							{#each selectedMembers as member (member.id)}
								<li>{member.name}</li>
							{/each}
						</ul>
						<p class="text-sm text-muted-foreground">
							Perderán el acceso a los cursos que solo reciben por este equipo. Su progreso e
							historial se conservarán; si otro equipo también les da el curso, mantendrán el
							acceso.
						</p>
					</div>
				{:else}
					<fieldset class="space-y-3" disabled={submitting}>
						<legend class="mb-2 text-sm font-medium">Integrantes del equipo</legend>
						{#if team.members.length === 0}
							<p class="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
								Este equipo no tiene integrantes para quitar.
							</p>
						{:else}
							<div
								class="max-h-60 space-y-2 overflow-y-auto rounded-xl border border-border/70 p-3"
							>
								{#each team.members as member (member.id)}
									<label
										class="flex cursor-pointer items-center gap-3 rounded-lg p-2 hover:bg-muted"
									>
										<input
											type="checkbox"
											name="membersIds"
											value={member.id}
											bind:group={selectedIds}
											class="size-4 shrink-0 accent-primary"
										/>
										<span>{member.name}{member.status === 'inactive' ? ' (Inactivo)' : ''}</span>
									</label>
								{/each}
							</div>
							<p class="text-sm text-muted-foreground" aria-live="polite">
								{selectedIds.length}
								{selectedIds.length === 1 ? 'persona seleccionada' : 'personas seleccionadas'}
							</p>
						{/if}
					</fieldset>
				{/if}
				{#if feedback}<p role="alert" class="text-sm text-destructive">{feedback}</p>{/if}
			</div>
			<div
				class="flex flex-col-reverse gap-3 border-t border-border/60 bg-muted/20 px-6 py-5 sm:flex-row sm:justify-end sm:px-8"
			>
				<Button
					type="button"
					variant="secondary"
					disabled={submitting}
					onclick={() => {
						if (reviewing) reviewing = false;
						else open = false;
						feedback = '';
					}}
				>
					{reviewing ? 'Volver' : 'Cancelar'}
				</Button>
				<Button
					type="submit"
					variant={reviewing ? 'danger' : 'primary'}
					disabled={submitting || team.members.length === 0}
				>
					{submitting ? 'Quitando…' : reviewing ? 'Confirmar retiro' : 'Continuar'}
				</Button>
			</div>
		</form>
	</Dialog.Content>
</Dialog.Root>
