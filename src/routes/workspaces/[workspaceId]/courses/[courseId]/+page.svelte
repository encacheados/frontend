<script lang="ts">
	import { enhance, type SubmitFunction } from '$app/forms';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';
	import * as Card from '#lib/components/ui/card/index.js';
	import Button from '#lib/components/ui/Button.svelte';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import type { CourseModule, CourseQuestion } from '#lib/types/course-editor.js';
	import { SvelteSet } from 'svelte/reactivity';

	let { data, form }: PageProps = $props();
	let savingSections: SvelteSet<string> = new SvelteSet();

	function submitFor(section: string): SubmitFunction {
		return () => {
			savingSections = new SvelteSet(savingSections).add(section);
			return async ({ update }) => {
				try {
					await update();
				} finally {
					const next = new SvelteSet(savingSections);
					next.delete(section);
					savingSections = next;
				}
			};
		};
	}

	function isSaving(section: string) {
		return savingSections.has(section);
	}

	function messageFor(section: string) {
		return form?.section === section ? (form.message ?? form.success) : undefined;
	}

	function feedbackClass(section: string) {
		return form?.section === section && 'message' in form
			? 'mt-3 text-sm text-destructive'
			: 'mt-3 text-sm text-primary';
	}

	function moduleSaveKey(module: CourseModule) {
		return `module-save-${module.id}`;
	}

	function moduleDeleteKey(module: CourseModule) {
		return `module-delete-${module.id}`;
	}

	function questionDeleteKey(question: CourseQuestion) {
		return `question-delete-${question.id}`;
	}
</script>

<div class="mx-auto grid w-full max-w-5xl gap-6">
	<a
		class="w-fit text-sm font-semibold text-primary underline-offset-4 hover:underline"
		href={resolve('/workspaces/[workspaceId]', { workspaceId: data.workspaceId })}
	>
		Volver a mis cursos
	</a>
	<header>
		<h1 class="text-3xl font-bold">Editar curso</h1>
		<p class="mt-2 text-muted-foreground">Guarda cada sección por separado.</p>
	</header>

	<div class="grid gap-6 lg:grid-cols-2">
		<Card.Root>
			<Card.Header>
				<Card.Title>Información del curso</Card.Title>
				<Card.Description>Edita el nombre y la descripción.</Card.Description>
			</Card.Header>
			<Card.Content>
				<form
					method="POST"
					action="?/saveDetails"
					use:enhance={submitFor('details')}
					class="grid gap-4"
				>
					<div class="grid gap-2">
						<Label for="course-name">Nombre</Label>
						<Input id="course-name" name="name" value={data.course.name} required />
					</div>
					<div class="grid gap-2">
						<Label for="course-description">Descripción</Label>
						<textarea
							id="course-description"
							name="description"
							rows="4"
							class="min-h-28 w-full rounded-lg border border-input bg-card px-4 py-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
							value={data.course.description}></textarea>
					</div>
					<Button type="submit" loading={isSaving('details')}>Guardar</Button>
				</form>
				{#if messageFor('details')}<p class={feedbackClass('details')} role="status">
						{messageFor('details')}
					</p>{/if}
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header>
				<Card.Title>Evaluación</Card.Title>
				<Card.Description
					>Define los intentos y el porcentaje mínimo de aprobación.</Card.Description
				>
			</Card.Header>
			<Card.Content>
				<form
					method="POST"
					action="?/saveEvaluation"
					use:enhance={submitFor('evaluation')}
					class="grid gap-4"
				>
					<div class="grid gap-2">
						<Label for="max-attempts">Intentos máximos</Label>
						<Input
							id="max-attempts"
							name="maxAttempts"
							type="number"
							min="1"
							step="1"
							value={data.evaluation.maxAttempts}
							required
						/>
					</div>
					<div class="grid gap-2">
						<Label for="passing-score">Puntaje mínimo de aprobación (%)</Label>
						<Input
							id="passing-score"
							name="passingScore"
							type="number"
							min="0"
							max="100"
							value={data.evaluation.passingScore}
							required
						/>
					</div>
					<Button type="submit" loading={isSaving('evaluation')}>Guardar</Button>
				</form>
				{#if messageFor('evaluation')}<p class={feedbackClass('evaluation')} role="status">
						{messageFor('evaluation')}
					</p>{/if}
			</Card.Content>
		</Card.Root>
	</div>

	<section class="grid gap-4" aria-labelledby="modules-title">
		<div>
			<h2 id="modules-title" class="text-2xl font-bold">Módulos</h2>
			<p class="mt-1 text-muted-foreground">Cada módulo incluye un archivo PDF o video.</p>
			<p class="mt-1 text-sm text-muted-foreground">
				Puedes cambiar el nombre del archivo existente; para reemplazarlo, el backend debe definir
				el formato del PATCH.
			</p>
		</div>
		{#each data.modules as module (module.id)}
			{@const saveKey = moduleSaveKey(module)}
			{@const deleteKey = moduleDeleteKey(module)}
			<Card.Root>
				<Card.Content class="grid gap-4 pt-6 md:grid-cols-[1fr_auto] md:items-end">
					<form
						method="POST"
						action="?/updateModule"
						use:enhance={submitFor(saveKey)}
						class="grid gap-4 sm:grid-cols-2 sm:items-end"
					>
						<input type="hidden" name="moduleId" value={module.id} />
						<div class="grid gap-2">
							<Label for={`module-name-${module.id}`}>Nombre del módulo</Label>
							<Input id={`module-name-${module.id}`} name="name" value={module.name} required />
						</div>
						<p class="text-sm text-muted-foreground sm:pb-3">
							{module.file.name} · {module.file.mimeType}
						</p>
						<Button type="submit" loading={isSaving(saveKey)}>Guardar</Button>
					</form>
					<form method="POST" action="?/deleteModule" use:enhance={submitFor(deleteKey)}>
						<input type="hidden" name="moduleId" value={module.id} />
						<Button type="submit" variant="danger" loading={isSaving(deleteKey)}
							>Eliminar módulo</Button
						>
					</form>
					{#if messageFor(`module-${module.id}`)}<p
							class={feedbackClass(`module-${module.id}`)}
							role="status"
						>
							{messageFor(`module-${module.id}`)}
						</p>{/if}
				</Card.Content>
			</Card.Root>
		{/each}
		<Card.Root>
			<Card.Header>
				<Card.Title>Agregar módulo</Card.Title>
				<Card.Description>Sube un archivo por módulo.</Card.Description>
			</Card.Header>
			<Card.Content>
				<form
					method="POST"
					action="?/addModule"
					enctype="multipart/form-data"
					use:enhance={submitFor('module-add')}
					class="grid gap-4 sm:grid-cols-2"
				>
					<div class="grid gap-2">
						<Label for="new-module-name">Nombre</Label>
						<Input id="new-module-name" name="name" required />
					</div>
					<div class="grid gap-2">
						<Label for="new-module-file">Archivo (PDF o video)</Label>
						<Input
							id="new-module-file"
							name="file"
							type="file"
							accept="application/pdf,video/*"
							required
						/>
					</div>
					<Button type="submit" loading={isSaving('module-add')} class="sm:col-span-2"
						>Agregar módulo</Button
					>
				</form>
				{#if messageFor('module-add')}<p class={feedbackClass('module-add')} role="status">
						{messageFor('module-add')}
					</p>{/if}
			</Card.Content>
		</Card.Root>
	</section>

	<section class="grid gap-4" aria-labelledby="questions-title">
		<div>
			<h2 id="questions-title" class="text-2xl font-bold">Preguntas</h2>
			<p class="mt-1 text-muted-foreground">
				Agrega preguntas de selección múltiple y marca una respuesta correcta.
			</p>
		</div>
		{#each data.questions as question (question.id)}
			{@const deleteKey = questionDeleteKey(question)}
			<Card.Root>
				<Card.Content class="grid gap-4 pt-6">
					<div class="flex flex-wrap items-start justify-between gap-4">
						<div>
							<p class="font-semibold">{question.position}. {question.prompt}</p>
							<ul class="mt-3 grid gap-2">
								{#each question.options as option (option.id)}
									<li class="text-sm text-muted-foreground">
										{option.isCorrect ? '✓' : '•'}
										{option.content}
									</li>
								{/each}
							</ul>
						</div>
						<form method="POST" action="?/deleteQuestion" use:enhance={submitFor(deleteKey)}>
							<input type="hidden" name="questionId" value={question.id} />
							<Button type="submit" variant="danger" loading={isSaving(deleteKey)}
								>Eliminar pregunta</Button
							>
						</form>
					</div>
					{#if messageFor(`question-${question.id}`)}<p
							class={feedbackClass(`question-${question.id}`)}
							role="status"
						>
							{messageFor(`question-${question.id}`)}
						</p>{/if}
				</Card.Content>
			</Card.Root>
		{/each}
		<Card.Root>
			<Card.Header>
				<Card.Title>Agregar pregunta</Card.Title>
				<Card.Description>Incluye al menos dos opciones y una respuesta correcta.</Card.Description>
			</Card.Header>
			<Card.Content>
				<form
					method="POST"
					action="?/addQuestion"
					use:enhance={submitFor('question-add')}
					class="grid gap-4"
				>
					<div class="grid gap-2">
						<Label for="question-prompt">Pregunta</Label>
						<Input id="question-prompt" name="prompt" required />
					</div>
					{#each [0, 1, 2, 3] as index (index)}
						<div class="grid gap-2">
							<Label for={`question-option-${index}`}>
								Opción {index + 1}{index < 2 ? ' (obligatoria)' : ''}
							</Label>
							<Input
								id={`question-option-${index}`}
								name={`option-${index}`}
								required={index < 2}
							/>
						</div>
					{/each}
					<div class="grid gap-2">
						<Label for="correct-option">Respuesta correcta</Label>
						<select
							id="correct-option"
							name="correctOption"
							required
							class="min-h-11 rounded-lg border border-input bg-card px-4 py-2 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
						>
							<option value="0">Opción 1</option>
							<option value="1">Opción 2</option>
							<option value="2">Opción 3</option>
							<option value="3">Opción 4</option>
						</select>
					</div>
					<Button type="submit" loading={isSaving('question-add')}>Agregar pregunta</Button>
				</form>
				{#if messageFor('question-add')}<p class={feedbackClass('question-add')} role="status">
						{messageFor('question-add')}
					</p>{/if}
			</Card.Content>
		</Card.Root>
	</section>
</div>
