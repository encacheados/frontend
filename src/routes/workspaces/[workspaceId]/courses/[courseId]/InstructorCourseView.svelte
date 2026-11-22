<script lang="ts">
	import { enhance, type SubmitFunction } from '$app/forms';
	import { refreshAll } from '$app/navigation';
	import { resolve } from '$app/paths';

	import * as Card from '#lib/components/ui/card/index.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import type { CourseModule, CourseQuestion } from '#lib/types/course-editor.ts';
	import { SvelteSet } from 'svelte/reactivity';
	import type { CourseDetails, CourseEvaluation } from '#lib/types/course-editor.ts';

	type InstructorData = {
		course: CourseDetails;
		modules: CourseModule[];
		evaluation: CourseEvaluation;
		questions: CourseQuestion[];
		workspaceId: string;
		role: 'instructor';
	};
	type InstructorForm = {
		section?: string;
		message?: string;
		success?: string | boolean;
	};

	let { data, form }: { data: InstructorData; form: InstructorForm | null } = $props();
	const savingSections = new SvelteSet<string>();
	let uploadProgress = $state<Record<string, number>>({});
	let uploadFeedback = $state<Record<string, { message: string; error: boolean }>>({});
	let optionCount = $state(2);
	let correctOption = $state('0');
	const isPublished = $derived(data.course.status === 'published');

	function submitFor(section: string): SubmitFunction {
		return () => {
			savingSections.add(section);
			return async ({ update }) => {
				try {
					await update();
				} finally {
					savingSections.delete(section);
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

	async function uploadModule(event: SubmitEvent, moduleId?: string) {
		event.preventDefault();
		const formElement = event.currentTarget as HTMLFormElement;
		const formData = new FormData(formElement);
		const name = String(formData.get('name') ?? '').trim();
		const file = formData.get('file');
		const key = moduleId ? `module-file-${moduleId}` : 'module-add';
		if (!file || !(file instanceof File) || file.size === 0 || (!moduleId && !name)) {
			uploadFeedback = {
				...uploadFeedback,
				[key]: { error: true, message: 'Ingresa un nombre y selecciona un archivo.' }
			};
			return;
		}

		const validationError = validateFile(file);
		if (validationError) {
			uploadFeedback = { ...uploadFeedback, [key]: { error: true, message: validationError } };
			return;
		}

		savingSections.add(key);
		uploadProgress = { ...uploadProgress, [key]: 0 };
		uploadFeedback = {
			...uploadFeedback,
			[key]: { error: false, message: 'Preparando la subida…' }
		};

		try {
			let activeModuleId = moduleId;
			for (let attempt = 0; attempt < 2; attempt += 1) {
				const prepareResponse = await fetch(`${window.location.pathname}/module-upload`, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						...(activeModuleId ? { moduleId: activeModuleId } : { name }),
						fileName: file.name,
						mimeType: file.type,
						sizeBytes: file.size
					})
				});
				const prepared = await readResponse(prepareResponse);
				if (!prepareResponse.ok) throw new Error(prepared.message);
				activeModuleId = prepared.moduleId;
				if (!activeModuleId) throw new Error('No se recibió el identificador del módulo.');

				try {
					uploadFeedback = {
						...uploadFeedback,
						[key]: { error: false, message: 'Subiendo archivo…' }
					};
					await uploadToSignedUrl(prepared.upload, file, key);
					uploadFeedback = {
						...uploadFeedback,
						[key]: { error: false, message: 'Confirmando archivo…' }
					};
					const confirmResponse = await fetch(
						`${window.location.pathname}/module-upload/${encodeURIComponent(activeModuleId)}/confirm`,
						{ method: 'POST' }
					);
					const confirmed = await readResponse(confirmResponse);
					if (!confirmResponse.ok) throw new Error(confirmed.message);
					break;
				} catch (uploadError) {
					if (attempt === 1) throw uploadError;
					uploadFeedback = {
						...uploadFeedback,
						[key]: { error: false, message: 'Renovando la URL de subida…' }
					};
				}
			}

			uploadFeedback = { ...uploadFeedback, [key]: { error: false, message: 'Archivo guardado.' } };
			formElement.reset();
			await refreshAll();
		} catch (error) {
			uploadFeedback = {
				...uploadFeedback,
				[key]: {
					error: true,
					message: error instanceof Error ? error.message : 'No se pudo subir el archivo.'
				}
			};
		} finally {
			savingSections.delete(key);
		}
	}

	function validateFile(file: File) {
		const limits: Record<string, number> = {
			'application/pdf': 20,
			'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 20,
			'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 20,
			'application/vnd.openxmlformats-officedocument.presentationml.presentation': 20,
			'image/png': 20,
			'image/jpeg': 20,
			'video/mp4': 200,
			'video/webm': 200
		};
		const maximumMegabytes = limits[file.type];
		if (!maximumMegabytes) return 'El archivo debe ser PDF, Office, PNG, JPG, MP4 o WebM.';
		if (file.size > maximumMegabytes * 1024 * 1024)
			return `El archivo supera el máximo de ${maximumMegabytes} MB.`;
	}

	function addOption() {
		if (optionCount < 10) optionCount += 1;
	}

	function removeOption() {
		if (optionCount > 2) {
			optionCount -= 1;
			if (Number(correctOption) >= optionCount) correctOption = '0';
		}
	}

	function uploadToSignedUrl(
		upload: { url: string; method: string; headers: Record<string, string> },
		file: File,
		key: string
	) {
		return new Promise<void>((resolve, reject) => {
			const xhr = new XMLHttpRequest();
			xhr.open(upload.method, upload.url);
			for (const [header, value] of Object.entries(upload.headers))
				xhr.setRequestHeader(header, value);
			xhr.upload.onprogress = (event) => {
				if (event.lengthComputable)
					uploadProgress = {
						...uploadProgress,
						[key]: Math.round((event.loaded / event.total) * 100)
					};
			};
			xhr.onload = () =>
				xhr.status >= 200 && xhr.status < 300
					? resolve()
					: reject(new Error('No se pudo subir el archivo. Inténtalo nuevamente.'));
			xhr.onerror = () => reject(new Error('No se pudo conectar con el almacenamiento.'));
			xhr.send(file);
		});
	}

	async function readResponse(response: Response) {
		try {
			const data = await response.json();
			return {
				...data,
				message: Array.isArray(data.message)
					? data.message.join(', ')
					: (data.message ?? response.statusText)
			};
		} catch {
			return { message: response.statusText || 'No se pudo completar la solicitud.' };
		}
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

	<Card.Root>
		<Card.Header>
			<Card.Title>Estado del curso</Card.Title>
			<Card.Description>
				{isPublished
					? 'Este curso ya está publicado.'
					: 'Completa los requisitos antes de asignarlo.'}
			</Card.Description>
		</Card.Header>
		<Card.Content>
			{#if isPublished}
				<p class="text-sm font-semibold text-primary">Publicado</p>
			{:else if data.course.readiness}
				{#if data.course.readiness.ready}
					<p class="text-sm font-semibold text-primary">El curso está listo para asignar.</p>
				{:else}
					<ul class="grid gap-2 text-sm text-muted-foreground">
						{#each data.course.readiness.missing as missing (missing)}
							<li>• {missing}</li>
						{/each}
					</ul>
				{/if}
				<form method="POST" action="?/publish" use:enhance={submitFor('publish')} class="mt-4">
					<Button
						type="submit"
						disabled={!data.course.readiness.ready}
						loading={isSaving('publish')}
					>
						Listo para asignar
					</Button>
				</form>
			{/if}
			{#if messageFor('publish')}<p class={feedbackClass('publish')} role="status">
					{messageFor('publish')}
				</p>{/if}
		</Card.Content>
	</Card.Root>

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
							maxlength="2000"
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
							value={data.evaluation.maxAttempts ?? ''}
							disabled={isPublished}
						/>
						<p class="text-sm text-muted-foreground">
							Deja este campo vacío para permitir intentos ilimitados.
						</p>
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
							disabled={isPublished}
							required
						/>
					</div>
					<Button type="submit" disabled={isPublished} loading={isSaving('evaluation')}
						>Guardar</Button
					>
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
			<p class="mt-1 text-muted-foreground">Cada módulo incluye un archivo de hasta 200 MB.</p>
		</div>
		{#each data.modules as module (module.id)}
			{@const saveKey = moduleSaveKey(module)}
			{@const deleteKey = moduleDeleteKey(module)}
			<Card.Root>
				<Card.Content class="grid gap-4 pt-6">
					<div class="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
						<form
							method="POST"
							action="?/updateModule"
							use:enhance={submitFor(saveKey)}
							class="grid gap-4 sm:grid-cols-2 sm:items-end"
						>
							<input type="hidden" name="moduleId" value={module.id} />
							<div class="grid gap-2">
								<Label for={`module-name-${module.id}`}>Nombre del módulo</Label>
								<Input
									id={`module-name-${module.id}`}
									name="name"
									value={module.name}
									maxlength={200}
									disabled={isPublished}
									required
								/>
							</div>
							<p class="text-sm text-muted-foreground sm:pb-3">
								{module.file
									? `${module.file.name} · ${module.file.mimeType}`
									: 'Archivo pendiente'}
							</p>
							<Button type="submit" disabled={isPublished} loading={isSaving(saveKey)}
								>Guardar</Button
							>
						</form>
						<form method="POST" action="?/deleteModule" use:enhance={submitFor(deleteKey)}>
							<input type="hidden" name="moduleId" value={module.id} />
							<Button
								type="submit"
								variant="danger"
								disabled={isPublished}
								loading={isSaving(deleteKey)}>Eliminar módulo</Button
							>
						</form>
					</div>
					<form
						onsubmit={(event) => uploadModule(event, module.id)}
						class="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end"
					>
						<div class="grid gap-2">
							<Label for={`module-file-${module.id}`}>Reemplazar archivo</Label>
							<Input
								id={`module-file-${module.id}`}
								name="file"
								type="file"
								accept=".pdf,.docx,.xlsx,.pptx,.png,.jpg,.jpeg,.mp4,.webm"
								disabled={isPublished}
							/>
						</div>
						<Button
							type="submit"
							disabled={isPublished}
							loading={isSaving(`module-file-${module.id}`)}>Guardar archivo</Button
						>
					</form>
					{#if isSaving(`module-file-${module.id}`)}
						<progress
							class="h-2 w-full accent-primary"
							value={uploadProgress[`module-file-${module.id}`] ?? 0}
							max="100">{uploadProgress[`module-file-${module.id}`] ?? 0}%</progress
						>
					{/if}
					{#if uploadFeedback[`module-file-${module.id}`]}<p
							class={uploadFeedback[`module-file-${module.id}`].error
								? 'text-sm text-destructive'
								: 'text-sm text-primary'}
							role="status"
						>
							{uploadFeedback[`module-file-${module.id}`].message}
						</p>{/if}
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
				<form onsubmit={(event) => uploadModule(event)} class="grid gap-4 sm:grid-cols-2">
					<div class="grid gap-2">
						<Label for="new-module-name">Nombre</Label>
						<Input
							id="new-module-name"
							name="name"
							maxlength={200}
							disabled={isPublished}
							required
						/>
					</div>
					<div class="grid gap-2">
						<Label for="new-module-file">Archivo</Label>
						<Input
							id="new-module-file"
							name="file"
							type="file"
							accept=".pdf,.docx,.xlsx,.pptx,.png,.jpg,.jpeg,.mp4,.webm"
							disabled={isPublished}
							required
						/>
					</div>
					<Button
						type="submit"
						disabled={isPublished}
						loading={isSaving('module-add')}
						class="sm:col-span-2">Agregar módulo</Button
					>
				</form>
				{#if isSaving('module-add')}
					<progress
						class="mt-3 h-2 w-full accent-primary"
						value={uploadProgress['module-add'] ?? 0}
						max="100">{uploadProgress['module-add'] ?? 0}%</progress
					>
				{/if}
				{#if uploadFeedback['module-add']}<p
						class={uploadFeedback['module-add'].error
							? 'mt-3 text-sm text-destructive'
							: 'mt-3 text-sm text-primary'}
						role="status"
					>
						{uploadFeedback['module-add'].message}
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
							<p class="font-semibold">{question.prompt}</p>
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
							<Button
								type="submit"
								variant="danger"
								disabled={isPublished}
								loading={isSaving(deleteKey)}>Eliminar pregunta</Button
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
						<Input
							id="question-prompt"
							name="prompt"
							maxlength={1000}
							disabled={isPublished}
							required
						/>
					</div>
					{#each Array.from({ length: optionCount }, (_, index) => index) as index (index)}
						<div class="grid gap-2">
							<Label for={`question-option-${index}`}>
								Opción {index + 1}{index < 2 ? ' (obligatoria)' : ''}
							</Label>
							<Input
								id={`question-option-${index}`}
								name={`option-${index}`}
								maxlength={500}
								disabled={isPublished}
								required
							/>
						</div>
					{/each}
					<div class="flex flex-wrap gap-2">
						<Button
							type="button"
							variant="secondary"
							disabled={isPublished || optionCount === 10}
							onclick={addOption}>Agregar alternativa</Button
						>
						<Button
							type="button"
							variant="tertiary"
							disabled={isPublished || optionCount === 2}
							onclick={removeOption}>Quitar alternativa</Button
						>
					</div>
					<div class="grid gap-2">
						<Label for="correct-option">Respuesta correcta</Label>
						<select
							id="correct-option"
							name="correctOption"
							required
							disabled={isPublished}
							bind:value={correctOption}
							class="min-h-11 rounded-lg border border-input bg-card px-4 py-2 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
						>
							{#each Array.from({ length: optionCount }, (_, index) => index) as index (index)}
								<option value={index}>Opción {index + 1}</option>
							{/each}
						</select>
					</div>
					<Button type="submit" disabled={isPublished} loading={isSaving('question-add')}
						>Agregar pregunta</Button
					>
				</form>
				{#if messageFor('question-add')}<p class={feedbackClass('question-add')} role="status">
						{messageFor('question-add')}
					</p>{/if}
			</Card.Content>
		</Card.Root>
	</section>
</div>
