<script lang="ts">
	import { DropdownMenu } from 'bits-ui';
	import * as Dialog from '#lib/components/ui/dialog/index.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import EllipsisIcon from '@lucide/svelte/icons/ellipsis';
	import { postWorkspaceRequest } from '#lib/services/workspace-request.ts';
	import type { WorkspaceMember } from '#lib/types/workspace-members.ts';

	let {
		member,
		endpoint,
		ondeactivated
	}: {
		member: WorkspaceMember;
		endpoint: string;
		ondeactivated: (userId: string) => void;
	} = $props();
	let open = $state(false);
	let submitting = $state(false);
	let feedback = $state('');

	async function deactivate() {
		if (submitting) return;
		submitting = true;
		feedback = '';
		const result = await postWorkspaceRequest<{ success: boolean }>(endpoint, {
			userId: member.id
		});
		submitting = false;
		if (!result.ok) {
			feedback = result.message;
			return;
		}
		ondeactivated(member.id);
		open = false;
	}
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger
		aria-label={`Acciones para ${member.name}`}
		class="inline-flex size-10 items-center justify-center rounded-md hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary"
	>
		<EllipsisIcon class="size-5" aria-hidden="true" />
	</DropdownMenu.Trigger>
	<DropdownMenu.Portal>
		<DropdownMenu.Content
			align="end"
			sideOffset={4}
			class="z-50 min-w-48 rounded-md border border-border bg-popover p-1 shadow-md"
		>
			<DropdownMenu.Item
				onSelect={() => {
					feedback = '';
					open = true;
				}}
				class="cursor-pointer rounded-sm px-3 py-2 text-sm text-destructive outline-none data-[highlighted]:bg-muted"
			>
				Quitar del workspace
			</DropdownMenu.Item>
		</DropdownMenu.Content>
	</DropdownMenu.Portal>
</DropdownMenu.Root>

<Dialog.Root bind:open>
	<Dialog.Content
		showCloseButton={false}
		class="gap-0 overflow-hidden p-0 sm:max-w-lg"
		onEscapeKeydown={(event) => {
			if (submitting) event.preventDefault();
		}}
		onInteractOutside={(event) => {
			if (submitting) event.preventDefault();
		}}
	>
		<div class="space-y-4 px-6 py-6 sm:px-8">
			<Dialog.Header class="text-left">
				<Dialog.Title class="text-xl font-bold">Quitar a {member.name} del workspace</Dialog.Title>
				<Dialog.Description class="mt-2">
					¿Estás seguro de que quieres quitar a esta persona del workspace?
				</Dialog.Description>
			</Dialog.Header>
			<p class="text-sm text-muted-foreground">
				Perderá el acceso a este workspace. Su cuenta e historial se conservarán.
				{#if member.role === 'instructor'}
					Sus cursos quedarán sin instructor.{/if}
			</p>
			{#if feedback}<p role="alert" class="text-sm text-destructive">{feedback}</p>{/if}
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
			<Button type="button" variant="danger" disabled={submitting} onclick={deactivate}>
				{submitting ? 'Quitando…' : 'Sí, quitar persona'}
			</Button>
		</div>
	</Dialog.Content>
</Dialog.Root>
