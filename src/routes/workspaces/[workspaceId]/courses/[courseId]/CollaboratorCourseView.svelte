<script lang="ts">
	import { enhance, type SubmitFunction } from '$app/forms';
	import * as Card from '#lib/components/ui/card/index.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import CheckCircle2Icon from '@lucide/svelte/icons/check-circle-2';
	import AwardIcon from '@lucide/svelte/icons/award';
	import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import type {
		CourseDetails,
		CourseModule,
		CourseEvaluation,
		CourseQuestion
	} from '#lib/types/course-editor.ts';
	import { getPreviewKind } from '#lib/types/file-preview.ts';
	import type { AssignedCourse } from '#lib/types/collaborator-home.ts';
	import CourseEvaluationView from './CourseEvaluationView.svelte';
	import { untrack } from 'svelte';

	type CollaboratorData = {
		course: CourseDetails;
		modules: CourseModule[];
		assignment: AssignedCourse | null;
		evaluation: CourseEvaluation;
		questions: CourseQuestion[];
		state?: { currentModuleIndex: number; attemptsLeft: number | null };
	};

	let { data }: { data: CollaboratorData } = $props();
	let backendCurrentModuleIndex = $state(untrack(() => data.state?.currentModuleIndex ?? 0));
	let currentIndex = $state(
		untrack(() =>
			Math.max(0, Math.min(data.state?.currentModuleIndex ?? 0, data.modules.length - 1))
		)
	);
	let evaluationMode = $state(false);
	let feedback = $state('');
	let completing = $state(false);
	let openedModuleId = $state('');
	let openForm = $state<HTMLFormElement>();

	const currentModule = $derived(data.modules[currentIndex] ?? null);
	const currentModuleCompleted = $derived(
		data.assignment?.status === 'completed' || backendCurrentModuleIndex > currentIndex
	);
	const previewKind = $derived(getPreviewKind(currentModule?.file?.mimeType));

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
							currentModuleIndex?: number;
						};
						if (typeof resultData.currentModuleIndex === 'number')
							backendCurrentModuleIndex = resultData.currentModuleIndex;
					}
					await update({ reset: false });
				} finally {
					completing = false;
				}
			};
		};
	}

	function goToNextModule() {
		if (!currentModuleCompleted) {
			feedback = 'Completa este módulo antes de continuar al siguiente.';
			return;
		}
		feedback = '';
		if (currentIndex < data.modules.length - 1) {
			currentIndex =
				data.assignment?.status === 'completed'
					? currentIndex + 1
					: Math.min(backendCurrentModuleIndex, data.modules.length - 1);
		} else evaluationMode = true;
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

<div class="mx-auto grid w-full max-w-7xl gap-6">
	<header class="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
		<div>
			<h1 class="mt-2 text-3xl font-bold">{data.course.name}</h1>
			{#if data.course.description}
				<p class="mt-2 text-muted-foreground">{data.course.description}</p>
			{/if}
		</div>
		{#if data.modules.length > 0}
			<Card.Root class="flex-row items-center gap-3 px-4 py-3 text-sm">
				<span class="font-semibold text-primary">{currentIndex + 1}</span>
				<div
					class="h-1.5 w-20 overflow-hidden rounded-full bg-muted"
					role="progressbar"
					aria-label="Progreso de módulos"
					aria-valuemin="0"
					aria-valuemax={data.modules.length}
					aria-valuenow={currentIndex}
				>
					<div
						class="h-full rounded-full bg-primary transition-[width]"
						style={`width: ${Math.round(((currentIndex + 1) / data.modules.length) * 100)}%`}
					></div>
				</div>
				<span class="text-muted-foreground">de {data.modules.length} módulos</span>
			</Card.Root>
		{/if}
	</header>
	{#if data.modules.length === 0}
		<Card.Root>
			<Card.Content class="pt-6">
				<p class="text-muted-foreground">Este curso todavía no tiene módulos disponibles.</p>
			</Card.Content>
		</Card.Root>
	{:else if evaluationMode}
		<CourseEvaluationView
			evaluation={data.evaluation}
			questions={data.questions}
			assignment={data.assignment}
			attemptsLeft={data.state ? data.state.attemptsLeft : data.evaluation.maxAttempts}
			onback={() => (evaluationMode = false)}
		/>
	{:else if currentModule}
		{#if data.assignment?.accessState === 'overdue_read_only'}
			<p class="rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm">
				El plazo venció. Puedes revisar el material, pero no puedes completar módulos.
			</p>
		{/if}
		<Card.Root>
			<Card.Header>
				<Card.Title class="text-xl">{currentModule.name}</Card.Title>
			</Card.Header>
			<Card.Content class="grid gap-5">
				{#if currentModule.file}
					{#if previewKind === 'pdf'}
						<iframe
							class="h-[70vh] w-full rounded-lg border"
							src={currentModule.file.previewUrl}
							title={`Vista previa de ${currentModule.file.name}`}
						></iframe>
					{:else if previewKind === 'image'}
						<img
							class="max-h-[70vh] w-full rounded-lg object-contain"
							src={currentModule.file.previewUrl}
							alt={currentModule.file.name}
							loading="lazy"
						/>
					{:else if previewKind === 'video'}
						{#key currentModule.id}
							<!-- svelte-ignore a11y_media_has_caption -->
							<video
								class="max-h-[70vh] w-full rounded-lg bg-black"
								src={currentModule.file.previewUrl}
								controls
								playsinline
								preload="metadata"
							>
								Tu navegador no puede reproducir este video.
								<a rel="external" href={currentModule.file.url}>Descargar</a>
							</video>
						{/key}
					{:else}
						<div class="rounded-lg border p-5">
							<p class="font-medium">{currentModule.file.name}</p>
							<p class="mt-1 text-sm text-muted-foreground">{currentModule.file.mimeType}</p>
							<a
								class="mt-4 inline-flex"
								href={currentModule.file.url}
								download={currentModule.file.name}
								target="_blank"
								rel="external noreferrer"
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
						<ChevronLeftIcon size={16} aria-hidden="true" />
						Anterior
					</Button>
					<div class="flex flex-wrap gap-3">
						<form method="POST" action="?/completeModule" use:enhance={submitComplete()}>
							<input type="hidden" name="moduleId" value={currentModule.id} />
							<Button
								type="submit"
								loading={completing}
								variant="secondary"
								disabled={data.assignment?.accessState !== 'active' ||
									data.assignment.status === 'completed' ||
									currentModuleCompleted}
							>
								<CheckCircle2Icon size={16} aria-hidden="true" />
								{currentModuleCompleted ? 'Módulo completado' : 'Marcar como completado'}
							</Button>
						</form>
						<Button type="button" onclick={goToNextModule}>
							{currentIndex === data.modules.length - 1 ? 'Ir a evaluación' : 'Siguiente'}
							<ChevronRightIcon size={16} aria-hidden="true" />
						</Button>
					</div>
				</div>
				{#if feedback}
					<p
						class={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold ${feedback.startsWith('Completa este módulo') ? 'border-warning/30 bg-warning-container/40 text-on-warning-container' : 'border-success/30 bg-success-container/40 text-on-success-container'}`}
						role="status"
					>
						{#if feedback.startsWith('Completa este módulo')}<AwardIcon
								size={16}
								aria-hidden="true"
							/>{:else}<CheckCircle2Icon size={16} aria-hidden="true" />{/if}
						{feedback}
					</p>
				{/if}
			</Card.Content>
		</Card.Root>
	{/if}
</div>
