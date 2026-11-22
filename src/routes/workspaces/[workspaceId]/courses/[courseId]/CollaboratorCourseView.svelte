<script lang="ts">
	import { enhance, type SubmitFunction } from '$app/forms';
	import { resolve } from '$app/paths';
	import * as Card from '#lib/components/ui/card/index.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import type { CourseDetails, CourseModule } from '#lib/types/course-editor.ts';
	import type { AssignedCourse } from '#lib/types/collaborator-home.ts';

	type CollaboratorData = {
		course: CourseDetails;
		modules: CourseModule[];
		assignment: AssignedCourse | null;
		workspaceId: string;
	};

	let { data }: { data: CollaboratorData } = $props();
	let currentIndex = $state(0);
	let feedback = $state('');
	let completing = $state(false);
	let openedModuleId = $state('');
	let openForm = $state<HTMLFormElement>();

	const currentModule = $derived(data.modules[currentIndex] ?? null);
	const isPreviewable = $derived.by(() => {
		const mimeType = currentModule?.file?.mimeType.toLowerCase() ?? '';
		return mimeType === 'application/pdf' || mimeType === 'image/png' || mimeType === 'image/jpeg';
	});

	$effect(() => {
		const module = currentModule;
		if (!module || openedModuleId === module.id) return;
		openedModuleId = module.id;
		queueMicrotask(() => openForm?.requestSubmit());
	});

	function submitOpen(): SubmitFunction {
		return () => {
			return async ({ result, update }) => {
				if (result.type === 'failure' && result.data)
					feedback = String(result.data.message ?? 'No se pudo registrar la apertura.');
				await update({ reset: false });
			};
		};
	}

	function submitComplete(): SubmitFunction {
		return () => {
			completing = true;
			feedback = '';
			return async ({ result, update }) => {
				try {
					if (result.type === 'failure' && result.data) {
						feedback = String(result.data.message ?? 'No se pudo registrar el progreso.');
					} else if (result.type === 'success' && result.data) {
						const resultData = result.data as {
							courseCompleted?: boolean;
							progressPercentage?: number;
						};
						if (currentIndex < data.modules.length - 1) {
							currentIndex += 1;
							feedback = 'Módulo completado. Puedes continuar con el siguiente.';
						} else {
							feedback = resultData.courseCompleted
								? 'Curso completado.'
								: 'Completaste el último módulo disponible.';
						}
					}
					await update({ reset: false });
				} finally {
					completing = false;
				}
			};
		};
	}
</script>

<form
	bind:this={openForm}
	method="POST"
	action="?/openModule"
	use:enhance={submitOpen()}
	class="hidden"
>
	<input type="hidden" name="moduleId" value={currentModule?.id ?? ''} />
</form>

<div class="mx-auto grid w-full max-w-5xl gap-6">
	<a
		class="w-fit text-sm font-semibold text-primary underline-offset-4 hover:underline"
		href={resolve('/workspaces/[workspaceId]', { workspaceId: data.workspaceId })}
	>
		Volver al inicio
	</a>

	<header>
		<h1 class="mt-2 text-3xl font-bold">{data.course.name}</h1>
		{#if data.course.description}
			<p class="mt-2 text-muted-foreground">{data.course.description}</p>
		{/if}
	</header>
	{#if data.modules.length === 0}
		<Card.Root>
			<Card.Content class="pt-6">
				<p class="text-muted-foreground">Este curso todavía no tiene módulos disponibles.</p>
			</Card.Content>
		</Card.Root>
	{:else if currentModule}
		{#if data.assignment?.accessState === 'overdue_read_only'}
			<p class="rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm">
				El plazo venció. Puedes revisar el material, pero no puedes completar módulos.
			</p>
		{/if}
		<Card.Root>
			<Card.Header>
				<Card.Description>Módulo {currentIndex + 1} de {data.modules.length}</Card.Description>
				<Card.Title>{currentModule.name}</Card.Title>
			</Card.Header>
			<Card.Content class="grid gap-5">
				{#if currentModule.file}
					{#if isPreviewable}
						{#if currentModule.file.mimeType.toLowerCase() === 'application/pdf'}
							<iframe
								class="h-[70vh] w-full rounded-lg border"
								src={currentModule.file.url}
								title={`Vista previa de ${currentModule.file.name}`}
							></iframe>
						{:else}
							<img
								class="max-h-[70vh] w-full rounded-lg object-contain"
								src={currentModule.file.url}
								alt={currentModule.file.name}
							/>
						{/if}
					{:else}
						<div class="rounded-lg border p-5">
							<p class="font-medium">{currentModule.file.name}</p>
							<p class="mt-1 text-sm text-muted-foreground">{currentModule.file.mimeType}</p>
							<a
								class="mt-4 inline-flex"
								href={currentModule.file.url}
								download={currentModule.file.name}
								target="_blank"
								rel="noreferrer"
							>
								<Button type="button">Descargar archivo</Button>
							</a>
						</div>
					{/if}
				{:else}
					<p class="text-muted-foreground">Este módulo no tiene un archivo disponible.</p>
				{/if}

				<div class="flex flex-wrap items-center justify-between gap-3">
					<Button
						type="button"
						variant="secondary"
						disabled={currentIndex === 0}
						onclick={() => (currentIndex -= 1)}
					>
						Módulo anterior
					</Button>
					<form method="POST" action="?/completeModule" use:enhance={submitComplete()}>
						<input type="hidden" name="moduleId" value={currentModule.id} />
						<Button
							type="submit"
							loading={completing}
							disabled={data.assignment?.accessState !== 'active' ||
								data.assignment.status === 'completed'}
						>
							{currentIndex === data.modules.length - 1
								? 'Completar curso'
								: 'Completar y continuar'}
						</Button>
					</form>
				</div>
				{#if feedback}
					<p class="text-sm text-primary" role="status">{feedback}</p>
				{/if}
			</Card.Content>
		</Card.Root>
	{/if}
</div>
