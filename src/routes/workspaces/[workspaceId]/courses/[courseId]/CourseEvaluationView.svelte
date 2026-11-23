<script lang="ts">
	import { enhance, type SubmitFunction } from '$app/forms';
	import * as Card from '#lib/components/ui/card/index.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import * as Dialog from '#lib/components/ui/dialog/index.ts';
	import AwardIcon from '@lucide/svelte/icons/award';
	import CheckCircle2Icon from '@lucide/svelte/icons/check-circle-2';
	import XCircleIcon from '@lucide/svelte/icons/x-circle';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import type { CourseEvaluation, CourseQuestion } from '#lib/types/course-editor.ts';
	import type { AssignedCourse } from '#lib/types/collaborator-home.ts';
	import { untrack } from 'svelte';

	type EvaluationForm = {
		section?: string;
		message?: string;
		attemptNumber?: number;
		attemptsLeft?: number | null;
		score?: number;
		passed?: boolean;
		passingScore?: number;
	};

	let {
		evaluation,
		questions,
		assignment,
		attemptsLeft,
		onback
	}: {
		evaluation: CourseEvaluation;
		questions: CourseQuestion[];
		assignment: AssignedCourse | null;
		attemptsLeft?: number | null;
		onback: () => void;
	} = $props();

	let answers = $state<Record<string, string>>({});
	let submitting = $state(false);
	let remainingAttempts = $state<number | null>(
		untrack(() => (attemptsLeft === undefined ? evaluation.maxAttempts : attemptsLeft))
	);
	let attemptResult = $state<EvaluationForm | null>(null);
	let resultDialogOpen = $state(false);

	const answeredCount = $derived(Object.keys(answers).length);
	const allAnswered = $derived(
		questions.length > 0 &&
			answeredCount === questions.length &&
			questions.every((question) => Boolean(answers[question.id]))
	);

	const noAttemptsLeft = $derived(remainingAttempts === 0);

	const unavailableMessage = $derived.by(() => {
		if (assignment?.status === 'completed') return 'Ya aprobaste la evaluación de este curso.';
		if (assignment?.accessState === 'overdue_read_only')
			return 'El plazo del curso venció. Ya no puedes rendir la evaluación.';
		if (noAttemptsLeft) return 'No te quedan intentos para rendir la evaluación.';
		if (assignment?.accessState === 'revoked') return 'Ya no tienes acceso a este curso.';
		return null;
	});

	function submitEvaluation(): SubmitFunction {
		return () => {
			submitting = true;
			return async ({ result, update }) => {
				try {
					if (result.type === 'success' && result.data) {
						const resultData = result.data as EvaluationForm;
						attemptResult = resultData;
						if (resultData.section === 'evaluation') resultDialogOpen = true;
						if (resultData.section === 'evaluation') {
							remainingAttempts =
								typeof resultData.attemptsLeft === 'number' ? resultData.attemptsLeft : null;
						}
					} else if (result.type === 'failure' && result.data) {
						attemptResult = result.data as EvaluationForm;
						if (attemptResult.section === 'evaluation') resultDialogOpen = true;
					}
					await update({ reset: false });
				} finally {
					submitting = false;
				}
			};
		};
	}

	function serializedAnswers() {
		return JSON.stringify(
			questions
				.filter((question) => answers[question.id])
				.map((question) => ({
					questionId: question.id,
					optionId: answers[question.id]
				}))
		);
	}
</script>

<div class="grid gap-5">
	<div>
		<Button type="button" variant="secondary" onclick={onback}>
			<ArrowLeftIcon size={16} aria-hidden="true" />
			Volver a módulos
		</Button>
	</div>
	<div class="grid gap-4">
		<Card.Root>
			<Card.Header>
				<Card.Description class="flex items-center gap-2"
					><AwardIcon size={16} aria-hidden="true" />Evaluación final</Card.Description
				>
				<Card.Title>Información de la evaluación</Card.Title>
			</Card.Header>
			<Card.Content class="grid gap-4">
				<div class="grid gap-3 text-sm">
					<div class="flex items-center justify-between gap-3 rounded-md bg-muted/60 px-3 py-2.5">
						<span class="text-muted-foreground">Puntaje mínimo de aprobación</span><strong
							>{evaluation.passingScore}%</strong
						>
					</div>
					{#if remainingAttempts === null}
						<div class="flex items-center justify-between gap-3 rounded-md bg-muted/60 px-3 py-2.5">
							<span class="text-muted-foreground">Intentos máximos</span><strong>Ilimitados</strong>
						</div>
					{:else if noAttemptsLeft}
						<div
							class="flex items-center justify-between gap-3 rounded-md bg-destructive/5 px-3 py-2.5 text-destructive"
						>
							<span>Intentos disponibles</span><strong>0</strong>
						</div>
					{:else if remainingAttempts !== null}
						<div class="flex items-center justify-between gap-3 rounded-md bg-muted/60 px-3 py-2.5">
							<span class="text-muted-foreground">Intentos disponibles</span><strong
								>{remainingAttempts}</strong
							>
						</div>
					{/if}
				</div>
			</Card.Content>
		</Card.Root>
	</div>

	{#if unavailableMessage}
		<p class="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm" role="alert">
			{unavailableMessage}
		</p>
	{:else if questions.length === 0}
		<p class="text-muted-foreground">
			Este curso todavía no tiene preguntas disponibles para la evaluación.
		</p>
	{:else}
		<form
			method="POST"
			action="?/submitEvaluation"
			use:enhance={submitEvaluation()}
			class="grid gap-5"
		>
			<input type="hidden" name="answers" value={serializedAnswers()} />
			{#each questions as question, index (question.id)}
				<div class="rounded-lg border bg-card p-4 sm:p-5">
					<fieldset class="grid gap-3">
						<legend class="mb-3 flex w-full items-start gap-3 font-semibold">
							<span
								class="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary"
								>{index + 1}</span
							>
							<span class="pt-1">{question.prompt}</span>
						</legend>
						{#each question.options as option (option.id)}
							<label
								class={`flex cursor-pointer items-start gap-3 rounded-md border px-3 py-3 transition-colors ${answers[question.id] === option.id ? 'border-primary bg-primary/5' : 'border-transparent hover:border-border hover:bg-muted/50'}`}
							>
								<input
									class="mt-1 accent-primary"
									type="radio"
									name={`question-${question.id}`}
									value={option.id}
									checked={answers[question.id] === option.id}
									onchange={() => (answers = { ...answers, [question.id]: option.id })}
									required
								/>
								<span class="text-sm leading-relaxed">{option.content}</span>
							</label>
						{/each}
					</fieldset>
				</div>
			{/each}

			<div class="flex flex-wrap justify-between gap-3">
				<Button type="submit" loading={submitting} disabled={!allAnswered || noAttemptsLeft}>
					Enviar evaluación
				</Button>
			</div>
		</form>
	{/if}

	<Dialog.Root bind:open={resultDialogOpen}>
		<Dialog.Content showCloseButton={false} class="sm:max-w-md">
			<Dialog.Header>
				<Dialog.Title class="flex items-center gap-2">
					{#if attemptResult?.passed}
						<CheckCircle2Icon class="text-success" size={20} aria-hidden="true" />
					{:else}
						<XCircleIcon class="text-destructive" size={20} aria-hidden="true" />
					{/if}
					Resultado de la evaluación
				</Dialog.Title>
			</Dialog.Header>
			{#if typeof attemptResult?.score === 'number'}
				<div
					class={`rounded-lg border p-5 text-center ${attemptResult.passed ? 'border-success/30 bg-success-container/40 text-on-success-container' : 'border-destructive/30 bg-destructive/5 text-destructive'}`}
					role="status"
				>
					<p class="text-sm font-semibold">Puntaje obtenido</p>
					<p class="mt-1 font-heading text-4xl font-bold">{attemptResult.score}%</p>
					<p class="mt-2 text-sm">
						Puntaje necesario: {attemptResult.passingScore ?? evaluation.passingScore}%
					</p>
					<p class="mt-3 font-semibold">
						{attemptResult.passed ? 'Aprobaste la evaluación.' : 'No alcanzaste el puntaje mínimo.'}
					</p>
				</div>
			{/if}
			<Dialog.Footer>
				<Button type="button" onclick={() => (resultDialogOpen = false)}>Continuar</Button>
			</Dialog.Footer>
		</Dialog.Content>
	</Dialog.Root>
</div>
