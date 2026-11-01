<script lang="ts">
	import * as Dialog from '#lib/components/ui/dialog/index.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import { createWorkspaceCourse } from '#lib/services/course-management.ts';
	import type { CreateCourseResponse, WorkspaceCourse } from '#lib/types/course-management.ts';

	let {
		courses,
		oncreated
	}: {
		courses: WorkspaceCourse[];
		oncreated: (course: CreateCourseResponse) => void;
	} = $props();

	let open = $state(false);
	let title = $state('');
	let passingScore = $state<number | undefined>(undefined);
	let unlimitedAttempts = $state(true);
	let maxAttempts = $state<number | undefined>(undefined);
	let submitting = $state(false);
	let feedback = $state('');

	function startCreating() {
		title = '';
		passingScore = undefined;
		unlimitedAttempts = true;
		maxAttempts = undefined;
		feedback = '';
		open = true;
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (submitting) return;

		feedback = '';

		if (passingScore === undefined) {
			feedback = 'Ingresa el puntaje de aprobación.';
			return;
		}

		if (!unlimitedAttempts && maxAttempts === undefined) {
			feedback = 'Ingresa el máximo de intentos.';
			return;
		}

		submitting = true;

		try {
			const result = await createWorkspaceCourse(
				{
					title,
					passingScore,
					...(unlimitedAttempts ? {} : { maxAttempts })
				},
				courses
			);

			if (result.status === 'duplicate_title') {
				feedback = 'Ya existe un curso con ese título en el workspace.';
				return;
			}

			if (result.status === 'invalid_input') {
				feedback = result.message;
				return;
			}

			oncreated(result.course);
			open = false;
		} catch {
			feedback = 'No pudimos crear el curso. Inténtalo nuevamente.';
		} finally {
			submitting = false;
		}
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Trigger>
		{#snippet child({ props })}
			<Button {...props} onclick={startCreating}>Crear curso</Button>
		{/snippet}
	</Dialog.Trigger>

	<Dialog.Content
		showCloseButton={false}
		class="max-h-[90dvh] overflow-y-auto sm:max-w-lg"
		onEscapeKeydown={(event) => {
			if (submitting) event.preventDefault();
		}}
		onInteractOutside={(event) => {
			if (submitting) event.preventDefault();
		}}
	>
		<Dialog.Header>
			<Dialog.Title>Crear curso</Dialog.Title>
			<Dialog.Description>
				El curso se creará en borrador. Después podrás asignarle un instructor.
			</Dialog.Description>
		</Dialog.Header>

		<form onsubmit={submit} class="space-y-6">
			<div class="space-y-2">
				<Label for="course-title">Título del curso</Label>
				<Input
					id="course-title"
					name="title"
					bind:value={title}
					placeholder="Por ejemplo, Inducción de seguridad"
					disabled={submitting}
					required
				/>
			</div>

			<div class="space-y-2">
				<Label for="course-passing-score">Puntaje de aprobación (%)</Label>
				<Input
					id="course-passing-score"
					name="passingScore"
					type="number"
					min="0"
					max="100"
					step="0.01"
					bind:value={passingScore}
					aria-describedby="course-passing-score-help"
					disabled={submitting}
					required
				/>
				<p id="course-passing-score-help" class="text-sm text-muted-foreground">
					Ingresa un valor entre 0 y 100.
				</p>
			</div>

			<div class="space-y-3">
				<label class="flex items-center gap-2 text-sm" for="course-unlimited-attempts">
					<input
						id="course-unlimited-attempts"
						type="checkbox"
						bind:checked={unlimitedAttempts}
						disabled={submitting}
						class="size-4 accent-primary"
					/>
					Sin límite de intentos
				</label>

				{#if !unlimitedAttempts}
					<div class="space-y-2">
						<Label for="course-max-attempts">Máximo de intentos</Label>
						<Input
							id="course-max-attempts"
							name="maxAttempts"
							type="number"
							min="1"
							step="1"
							bind:value={maxAttempts}
							disabled={submitting}
							required
						/>
					</div>
				{/if}
			</div>

			{#if feedback}
				<p role="alert" class="text-sm text-destructive">{feedback}</p>
			{/if}

			<Dialog.Footer>
				<Button
					type="button"
					variant="secondary"
					disabled={submitting}
					onclick={() => (open = false)}
				>
					Cancelar
				</Button>
				<Button type="submit" disabled={submitting}>
					{submitting ? 'Creando curso…' : 'Crear curso'}
				</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>
