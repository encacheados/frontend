<script lang="ts">
	import { resolve } from '$app/paths';
	import * as Dialog from '#lib/components/ui/dialog/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import XIcon from '@lucide/svelte/icons/x';
	import type {
		AssignableWorkspaceRole,
		RegisteredPerson,
		WorkspaceMember
	} from '#lib/types/workspace-members.ts';
	import {
		isValidRut,
		lookupWorkspacePerson,
		assignWorkspaceMember
	} from '#lib/services/workspace-members.ts';

	let {
		workspaceId,
		workspaceName,
		members,
		onassigned
	}: {
		workspaceId: string;
		workspaceName: string;
		members: WorkspaceMember[];
		onassigned: (member: WorkspaceMember) => void;
	} = $props();

	let open = $state(false);
	let rut = $state('');
	let role = $state<AssignableWorkspaceRole | ''>('');
	let confirmExit = $state(false);
	let assigning = $state(false);

	const hasChanges = $derived(rut.trim() !== '' || role !== '');

	function startAdding() {
		rut = '';
		role = '';
		confirmExit = false;
		person = null;
		feedback = '';
		open = true;
	}

	function requestClose() {
		if (searching || assigning) return;
		if (hasChanges) {
			confirmExit = true;
			return;
		}

		open = false;
	}

	function discardAndClose() {
		rut = '';
		role = '';
		confirmExit = false;
		open = false;
	}

	let person = $state<RegisteredPerson | null>(null);
	let feedback = $state('');
	let searching = $state(false);

	const roleLabels = {
		admin: 'Administrador',
		collaborator: 'Colaborador',
		instructor: 'Instructor',
		auditor: 'Auditor'
	};

	async function searchPerson() {
		if (searching) return;

		feedback = '';

		if (!isValidRut(rut)) {
			feedback = 'Ingresa un RUT válido, incluyendo su dígito verificador.';
			return;
		}

		if (!role) {
			feedback = 'Selecciona el rol que tendrá la persona en este workspace.';
			return;
		}

		searching = true;

		try {
			const result = await lookupWorkspacePerson(
				rut,
				members,
				resolve('/workspaces/[workspaceId]/members/lookup', { workspaceId })
			);

			if (result.status === 'not_found') {
				feedback =
					'No hay una persona registrada con este RUT. Pídele que se registre en Trace antes de agregarla.';
				return;
			}

			if (result.status === 'already_member') {
				feedback =
					`Esta persona ya pertenece al workspace como ${roleLabels[result.member.role].toLowerCase()}. ` +
					'No puedes agregarla nuevamente ni asignarle otro rol desde este formulario.';
				return;
			}

			if (result.status === 'error') {
				feedback = result.message;
				return;
			}
			person = result.person;
		} catch {
			feedback = 'No pudimos consultar a la persona. Inténtalo nuevamente.';
		} finally {
			searching = false;
		}
	}

	function returnToSearch() {
		person = null;
		feedback = '';
	}

	async function confirmAssignment() {
		if (!person || !role || assigning) return;

		assigning = true;
		feedback = '';

		try {
			const result = await assignWorkspaceMember(
				{ rut: person.rut, role },
				resolve('/workspaces/[workspaceId]/members/assign', { workspaceId })
			);
			if (result.status === 'error') {
				feedback = result.message;
				return;
			}

			onassigned(result.member);
			discardAndClose();
		} catch {
			feedback = 'No pudimos completar la asignación. Inténtalo nuevamente.';
		} finally {
			assigning = false;
		}
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Trigger>
		{#snippet child({ props })}
			<Button {...props} onclick={startAdding} class="w-full shrink-0 sm:w-auto">
				Agregar persona
			</Button>
		{/snippet}
	</Dialog.Trigger>

	<Dialog.Content
		showCloseButton={false}
		class="max-h-[90dvh] gap-0 overflow-y-auto p-0 sm:max-w-2xl"
		onEscapeKeydown={(event) => {
			event.preventDefault();
			requestClose();
		}}
		onInteractOutside={(event) => {
			event.preventDefault();
			requestClose();
		}}
	>
		<div class="relative border-b border-border px-6 py-6 sm:px-8">
			<Dialog.Header class="pr-10 text-left">
				<Dialog.Title class="text-xl font-bold">
					{confirmExit ? '¿Salir sin agregar a la persona?' : 'Agregar persona'}
				</Dialog.Title>

				<Dialog.Description class="mt-2">
					{#if confirmExit}
						Los datos ingresados se perderán. No se ha realizado ninguna asignación.
					{:else}
						Agrega una persona registrada en Trace a {workspaceName}.
					{/if}
				</Dialog.Description>
			</Dialog.Header>

			<button
				type="button"
				class="absolute top-5 right-5 inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
				aria-label="Cerrar formulario"
				onclick={requestClose}
			>
				<XIcon class="size-5" aria-hidden="true" />
			</button>
		</div>

		{#if confirmExit}
			<div class="flex flex-col-reverse gap-3 px-6 py-6 sm:flex-row sm:justify-end sm:px-8">
				<Button variant="secondary" onclick={() => (confirmExit = false)}>
					Seguir completando
				</Button>
				<Button variant="danger" onclick={discardAndClose}>Salir sin guardar</Button>
			</div>
		{:else}
			<div class="border-b border-border bg-muted/40 px-6 py-4 sm:px-8">
				<ol aria-label="Pasos para agregar una persona" class="grid grid-cols-2 gap-4 text-sm">
					{#each ['Buscar persona', 'Confirmar asignación'] as label, index (label)}
						{@const active = index === (person ? 1 : 0)}
						<li
							aria-current={active ? 'step' : undefined}
							class={`flex items-center gap-3 ${
								active ? 'font-semibold text-primary' : 'text-muted-foreground'
							}`}
						>
							<span
								class={`flex size-7 shrink-0 items-center justify-center rounded-full ${
									active ? 'bg-primary text-primary-foreground' : 'border border-border'
								}`}
								aria-hidden="true"
							>
								{index + 1}
							</span>
							{label}
						</li>
					{/each}
				</ol>
			</div>
			{#if person}
				<div class="space-y-5 px-6 py-7 sm:px-8" aria-live="polite">
					<div>
						<h3 class="text-lg font-semibold">Confirma los datos de la persona</h3>
						<p class="mt-2 text-sm text-muted-foreground">
							Revisa que corresponda a la persona que quieres agregar.
						</p>
					</div>

					<dl class="space-y-4 rounded-xl border border-border bg-muted/30 p-5">
						<div>
							<dt class="text-sm text-muted-foreground">Nombre</dt>
							<dd class="mt-1 font-semibold">{person.name}</dd>
						</div>
						<div>
							<dt class="text-sm text-muted-foreground">RUT</dt>
							<dd class="mt-1 font-medium">{person.rut}</dd>
						</div>
						<div>
							<dt class="text-sm text-muted-foreground">Workspace</dt>
							<dd class="mt-1 font-medium">{workspaceName}</dd>
						</div>
						<div>
							<dt class="text-sm text-muted-foreground">Rol que se asignará</dt>
							<dd class="mt-1 font-medium">{role ? roleLabels[role] : ''}</dd>
						</div>
					</dl>

					<p class="text-sm text-muted-foreground">
						La persona todavía no ha sido agregada al workspace.
					</p>

					{#if feedback}
						<p role="alert" class="rounded-lg border border-border bg-muted/50 p-4 text-sm">
							{feedback}
						</p>
					{/if}
				</div>
			{:else}
				<div class="space-y-7 px-6 py-7 sm:px-8">
					<div class="space-y-2">
						<Label for="member-rut">RUT de la persona</Label>
						<Input
							id="member-rut"
							name="rut"
							bind:value={rut}
							placeholder="12.345.678-5"
							autocomplete="off"
							aria-describedby="member-rut-help"
							disabled={searching}
							onkeydown={(event) => {
								if (event.key === 'Enter') {
									event.preventDefault();
									void searchPerson();
								}
							}}
						/>
						<p id="member-rut-help" class="text-sm text-muted-foreground">
							La persona debe tener una cuenta registrada en Trace.
						</p>
					</div>

					<fieldset disabled={searching}>
						<legend class="mb-3 text-sm font-medium"> Rol en el workspace </legend>

						<div class="grid gap-3 sm:grid-cols-3">
							<label
								class="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4 transition-colors has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-2 has-focus-visible:ring-primary"
							>
								<input
									type="radio"
									name="member-role"
									value="collaborator"
									bind:group={role}
									class="mt-1 accent-primary"
								/>
								<span>
									<span class="block font-semibold">Colaborador</span>
									<span class="mt-1 block text-sm text-muted-foreground">
										Realiza las capacitaciones que se le asignan.
									</span>
								</span>
							</label>

							<label
								class="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4 transition-colors has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-2 has-focus-visible:ring-primary"
							>
								<input
									type="radio"
									name="member-role"
									value="instructor"
									bind:group={role}
									class="mt-1 accent-primary"
								/>
								<span>
									<span class="block font-semibold">Instructor</span>
									<span class="mt-1 block text-sm text-muted-foreground">
										Prepara el contenido de los cursos a su cargo.
									</span>
								</span>
							</label>
							<label
								class="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4 transition-colors has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-2 has-focus-visible:ring-primary"
							>
								<input
									type="radio"
									name="member-role"
									value="auditor"
									bind:group={role}
									class="mt-1 accent-primary"
								/>
								<span>
									<span class="block font-semibold">Auditor</span>
									<span class="mt-1 block text-sm text-muted-foreground">
										Consulta las auditorías asignadas a este espacio de trabajo.
									</span>
								</span>
							</label>
						</div>
					</fieldset>
				</div>
				{#if feedback}
					<p role="alert" class="rounded-lg border border-border bg-muted/50 p-4 text-sm">
						{feedback}
					</p>
				{/if}
			{/if}
			<div
				class="flex flex-col-reverse gap-3 border-t border-border bg-muted/20 px-6 py-5 sm:flex-row sm:justify-end sm:px-8"
			>
				{#if person}
					<Button variant="secondary" disabled={assigning} onclick={returnToSearch}>Volver</Button>

					<Button loading={assigning} onclick={confirmAssignment}>Confirmar asignación</Button>
				{:else}
					<Button variant="secondary" disabled={searching} onclick={requestClose}>Cancelar</Button>
					<Button loading={searching} onclick={searchPerson}>Continuar</Button>
				{/if}
			</div>
		{/if}
	</Dialog.Content>
</Dialog.Root>
