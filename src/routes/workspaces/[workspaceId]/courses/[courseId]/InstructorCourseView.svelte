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
	import EyeIcon from '@lucide/svelte/icons/eye';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import HelpCircleIcon from '@lucide/svelte/icons/help-circle';
	import ListChecksIcon from '@lucide/svelte/icons/list-checks';
	import CheckCircle2Icon from '@lucide/svelte/icons/check-circle-2';
	import CircleIcon from '@lucide/svelte/icons/circle';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import Trash2Icon from '@lucide/svelte/icons/trash-2';
	import AwardIcon from '@lucide/svelte/icons/award';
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
	let step = $state(0);
	let preview = $state(false);
	let formDirty = $state<Record<string, boolean>>({});
	const steps = ['Estado', 'Información y evaluación', 'Módulos', 'Preguntas'];
	const isPublished = $derived(data.course.status === 'published');

	function updateFormDirty(key: string, form: HTMLFormElement | null) {
		if (!form) return;
		const changed = Array.from(form.elements).some((element) => {
			if (element instanceof HTMLInputElement && element.type === 'file')
				return Boolean(element.files?.length);
			if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)
				return element.value !== element.defaultValue;
			if (element instanceof HTMLSelectElement)
				return Array.from(element.options).some(
					(option) => option.selected !== option.defaultSelected
				);
			return false;
		});
		formDirty = { ...formDirty, [key]: changed && form.checkValidity() };
	}

	function setFormSaved(form: HTMLFormElement) {
		for (const element of Array.from(form.elements)) {
			if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)
				element.defaultValue = element.value;
			if (element instanceof HTMLSelectElement)
				for (const option of Array.from(element.options)) option.defaultSelected = option.selected;
		}
	}

	function submitFor(section: string, feedbackSection = section): SubmitFunction {
		return () => {
			savingSections.add(section);
			return async ({ update, formElement }) => {
				try {
					await update();
					if (form?.section === feedbackSection && !('message' in form)) {
						setFormSaved(formElement);
						formDirty = { ...formDirty, [section]: false };
					}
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
			formDirty = { ...formDirty, [key]: false };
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
		<p class="mt-2 text-muted-foreground">Completa el curso paso a paso.</p>
	</header>

	<nav aria-label="Progreso de edición" class="flex flex-wrap gap-2">
		{#each steps as label, index (label)}
			<button
				type="button"
				onclick={() => {
					step = index;
					preview = false;
				}}
				aria-current={step === index ? 'step' : undefined}
				class={`cursor-pointer rounded-full px-3 py-1.5 text-sm ${step === index ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}
				>{index + 1}. {label}</button
			>
		{/each}
	</nav>
	<div class="flex items-center justify-between gap-3">
		<Button
			type="button"
			variant="secondary"
			onclick={() => (preview = !preview)}
			aria-pressed={preview}
			>{#if preview}<PencilIcon size={16} aria-hidden="true" /> Editar{:else}<EyeIcon
					size={16}
					aria-hidden="true"
				/> Vista previa{/if}</Button
		>
	</div>

	{#if step === 0}{#if preview}<Card.Root
				><Card.Header><Card.Title>Estado del curso</Card.Title></Card.Header><Card.Content
					><p>
						{isPublished
							? 'Publicado'
							: data.course.readiness?.ready
								? 'Listo para asignar'
								: 'En preparación'}
					</p></Card.Content
				></Card.Root
			>{:else}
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
		{/if}{/if}

	{#if step === 1}{#if preview}
			<Card.Root
				><Card.Header><Card.Title>Información y evaluación</Card.Title></Card.Header><Card.Content
					><h3 class="font-semibold">{data.course.name}</h3>
					<p class="whitespace-pre-wrap">{data.course.description || 'Sin descripción.'}</p>
					<p class="mt-4">Intentos máximos: {data.evaluation.maxAttempts ?? 'Ilimitados'}</p>
					<p>Puntaje mínimo: {data.evaluation.passingScore}%</p></Card.Content
				></Card.Root
			>
		{:else}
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
							oninput={(event) => updateFormDirty('details', event.currentTarget)}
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
							<Button type="submit" disabled={!formDirty.details} loading={isSaving('details')}
								>Guardar</Button
							>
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
							oninput={(event) => updateFormDirty('evaluation', event.currentTarget)}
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
							<Button
								type="submit"
								disabled={isPublished || !formDirty.evaluation}
								loading={isSaving('evaluation')}>Guardar</Button
							>
						</form>
						{#if messageFor('evaluation')}<p class={feedbackClass('evaluation')} role="status">
								{messageFor('evaluation')}
							</p>{/if}
					</Card.Content>
				</Card.Root>
			</div>
		{/if}{/if}

	{#if step === 2}{#if preview}
			<Card.Root
				><Card.Header><Card.Title>Módulos</Card.Title></Card.Header><Card.Content
					><ol>
						{#each data.modules as module, i (module.id)}<li>
								{i + 1}. {module.name} · {module.file?.name ?? 'Archivo pendiente'}
							</li>{:else}<li>Aún no hay módulos.</li>{/each}
					</ol></Card.Content
				></Card.Root
			>
		{:else}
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
									use:enhance={submitFor(saveKey, `module-${module.id}`)}
									oninput={(event) => updateFormDirty(saveKey, event.currentTarget)}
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
									<Button
										type="submit"
										disabled={isPublished || !formDirty[saveKey]}
										loading={isSaving(saveKey)}>Guardar</Button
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
								onchange={(event) =>
									updateFormDirty(`module-file-${module.id}`, event.currentTarget)}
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
									disabled={isPublished || !formDirty[`module-file-${module.id}`]}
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
						<form
							onsubmit={(event) => uploadModule(event)}
							oninput={(event) => updateFormDirty('module-add', event.currentTarget)}
							onchange={(event) => updateFormDirty('module-add', event.currentTarget)}
							class="grid gap-4 sm:grid-cols-2"
						>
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
								disabled={isPublished || !formDirty['module-add']}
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
		{/if}{/if}

	{#if step === 3}
		{#if preview}
			<Card.Root>
				<Card.Header class="border-b border-border/60 pb-4">
					<div class="flex flex-wrap items-center justify-between gap-2">
						<div>
							<Card.Title class="flex items-center gap-2 text-xl">
								<HelpCircleIcon size={20} class="text-primary" aria-hidden="true" />
								Vista previa de la evaluación
							</Card.Title>
							<Card.Description class="mt-1">
								Así se presentan las preguntas y sus respuestas correctas configuradas.
							</Card.Description>
						</div>
						<span
							class="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground"
						>
							<ListChecksIcon size={14} aria-hidden="true" />
							{data.questions.length}
							{data.questions.length === 1 ? 'pregunta' : 'preguntas'}
						</span>
					</div>
				</Card.Header>
				<Card.Content class="pt-6">
					{#if data.questions.length > 0}
						<ol class="grid gap-5">
							{#each data.questions as question, i (question.id)}
								<li class="rounded-xl border border-border bg-card p-5 shadow-xs">
									<div class="flex items-start gap-3">
										<span
											class="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary"
										>
											{i + 1}
										</span>
										<div class="min-w-0 flex-1">
											<p class="text-base font-semibold leading-snug text-foreground">
												{question.prompt}
											</p>
											<ul class="mt-4 grid gap-2.5">
												{#each question.options as option, optIndex (option.id)}
													{@const letter = String.fromCharCode(65 + optIndex)}
													<li
														class={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition-colors ${
															option.isCorrect
																? 'border-primary/40 bg-primary/10 font-medium text-foreground'
																: 'border-border/70 bg-muted/30 text-muted-foreground'
														}`}
													>
														<div class="flex items-center gap-2.5">
															{#if option.isCorrect}
																<CheckCircle2Icon
																	size={18}
																	class="shrink-0 text-primary"
																	aria-hidden="true"
																/>
															{:else}
																<CircleIcon
																	size={18}
																	class="shrink-0 text-muted-foreground/60"
																	aria-hidden="true"
																/>
															{/if}
															<span class="font-mono text-xs font-semibold opacity-75"
																>{letter}.</span
															>
															<span>{option.content}</span>
														</div>
														{#if option.isCorrect}
															<span
																class="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary"
															>
																<AwardIcon size={12} aria-hidden="true" />
																Respuesta correcta
															</span>
														{/if}
													</li>
												{/each}
											</ul>
										</div>
									</div>
								</li>
							{/each}
						</ol>
					{:else}
						<div
							class="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-12 text-center"
						>
							<HelpCircleIcon size={32} class="mb-2 text-muted-foreground/60" aria-hidden="true" />
							<p class="font-medium text-foreground">Aún no hay preguntas</p>
							<p class="mt-1 text-sm text-muted-foreground">
								Cambia al modo edición para agregar la primera pregunta de evaluación.
							</p>
						</div>
					{/if}
				</Card.Content>
			</Card.Root>
		{:else}
			<section class="grid gap-6" aria-labelledby="questions-title">
				<div class="flex flex-wrap items-end justify-between gap-2">
					<div>
						<h2 id="questions-title" class="text-2xl font-bold">Preguntas</h2>
						<p class="mt-1 text-muted-foreground">
							Agrega preguntas de selección múltiple y marca una respuesta correcta.
						</p>
					</div>
					{#if data.questions.length > 0}
						<span
							class="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground"
						>
							<ListChecksIcon size={14} aria-hidden="true" />
							{data.questions.length}
							{data.questions.length === 1 ? 'pregunta creada' : 'preguntas creadas'}
						</span>
					{/if}
				</div>

				{#each data.questions as question, qIndex (question.id)}
					{@const deleteKey = questionDeleteKey(question)}
					<Card.Root>
						<Card.Content class="grid gap-4 pt-6">
							<div class="flex flex-wrap items-start justify-between gap-4">
								<div class="min-w-0 flex-1">
									<div class="flex items-start gap-2.5">
										<span
											class="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-bold text-primary"
										>
											#{qIndex + 1}
										</span>
										<p class="font-semibold leading-snug">{question.prompt}</p>
									</div>
									<ul class="mt-4 grid gap-2 sm:pl-8">
										{#each question.options as option (option.id)}
											<li
												class={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-sm ${
													option.isCorrect
														? 'border-primary/40 bg-primary/10 font-medium text-foreground'
														: 'border-transparent bg-muted/40 text-muted-foreground'
												}`}
											>
												{#if option.isCorrect}
													<CheckCircle2Icon
														size={16}
														class="shrink-0 text-primary"
														aria-hidden="true"
													/>
												{:else}
													<CircleIcon
														size={16}
														class="shrink-0 text-muted-foreground/60"
														aria-hidden="true"
													/>
												{/if}
												<span class="flex-1">{option.content}</span>
												{#if option.isCorrect}
													<span class="text-xs font-semibold text-primary">Correcta</span>
												{/if}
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
										loading={isSaving(deleteKey)}
									>
										<Trash2Icon size={16} aria-hidden="true" />
									</Button>
								</form>
							</div>
							{#if messageFor(`question-${question.id}`)}
								<p class={feedbackClass(`question-${question.id}`)} role="status">
									{messageFor(`question-${question.id}`)}
								</p>
							{/if}
						</Card.Content>
					</Card.Root>
				{/each}

				<Card.Root>
					<Card.Header>
						<Card.Title class="flex items-center gap-2">Nueva pregunta</Card.Title>
						<Card.Description
							>Incluye al menos dos opciones y marca cuál es la respuesta correcta.</Card.Description
						>
					</Card.Header>
					<Card.Content>
						<form
							method="POST"
							action="?/addQuestion"
							use:enhance={submitFor('question-add')}
							oninput={(event) => updateFormDirty('question-add', event.currentTarget)}
							onchange={(event) => updateFormDirty('question-add', event.currentTarget)}
							class="grid gap-6"
						>
							<!-- Bloque visual: Enunciado de la pregunta -->
							<div class="grid gap-2.5 rounded-xl border border-border bg-muted/30 p-4">
								<Label
									for="question-prompt"
									class="flex items-center gap-2 text-sm font-semibold text-foreground"
								>
									<HelpCircleIcon size={16} class="text-primary" aria-hidden="true" />
									Enunciado de la pregunta
								</Label>
								<Input
									id="question-prompt"
									name="prompt"
									placeholder="Ej: ¿Cuál es el objetivo principal de este módulo?"
									maxlength={1000}
									disabled={isPublished}
									required
								/>
							</div>

							<!-- Bloque visual: Alternativas de respuesta -->
							<div class="grid gap-3 rounded-xl border border-border bg-card p-4">
								<div
									class="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5"
								>
									<span class="flex items-center gap-2 text-sm font-semibold text-foreground">
										<ListChecksIcon size={16} class="text-primary" aria-hidden="true" />
										Alternativas de respuesta
									</span>
									<span class="text-xs text-muted-foreground">
										Haz clic en el círculo para marcar la correcta ({optionCount}/10)
									</span>
								</div>

								<input type="hidden" name="correctOption" value={correctOption} />

								<div class="grid gap-2.5">
									{#each Array.from({ length: optionCount }, (_, index) => index) as index (index)}
										{@const isSelected = correctOption === String(index)}
										<div
											class={`flex items-center gap-2.5 rounded-lg border p-2 transition-colors ${
												isSelected
													? 'border-primary/50 bg-primary/5'
													: 'border-border/80 bg-background'
											}`}
										>
											<button
												type="button"
												disabled={isPublished}
												onclick={() => (correctOption = String(index))}
												aria-label={`Marcar opción ${index + 1} como correcta`}
												aria-pressed={isSelected}
												title={isSelected
													? 'Respuesta correcta seleccionada'
													: 'Marcar como respuesta correcta'}
												class={`flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
													isSelected
														? 'bg-primary text-primary-foreground'
														: 'text-muted-foreground hover:bg-muted hover:text-foreground'
												}`}
											>
												{#if isSelected}
													<CheckCircle2Icon size={18} aria-hidden="true" />
												{:else}
													<CircleIcon size={18} aria-hidden="true" />
												{/if}
											</button>

											<div class="min-w-0 flex-1">
												<Label for={`question-option-${index}`} class="sr-only">
													Opción {index + 1}{index < 2 ? ' (obligatoria)' : ''}
												</Label>
												<Input
													id={`question-option-${index}`}
													name={`option-${index}`}
													placeholder={`Alternativa ${index + 1}${index < 2 ? ' (obligatoria)' : ''}`}
													maxlength={500}
													disabled={isPublished}
													required
												/>
											</div>

											{#if isSelected}
												<span
													class="hidden shrink-0 rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary sm:inline-flex"
												>
													Correcta
												</span>
											{/if}
										</div>
									{/each}
								</div>

								<div class="flex flex-wrap items-center justify-between gap-2 pt-1">
									<div class="flex flex-wrap gap-2">
										<Button
											type="button"
											variant="secondary"
											disabled={isPublished || optionCount === 10}
											onclick={addOption}
										>
											<PlusIcon size={16} aria-hidden="true" />
											Agregar alternativa
										</Button>
										<Button
											type="button"
											variant="tertiary"
											disabled={isPublished || optionCount === 2}
											onclick={removeOption}
										>
											<Trash2Icon size={16} aria-hidden="true" />
											Quitar última
										</Button>
									</div>
								</div>
							</div>

							<Button
								type="submit"
								disabled={isPublished || !formDirty['question-add']}
								loading={isSaving('question-add')}
							>
								<PlusIcon size={16} aria-hidden="true" />
								Agregar pregunta
							</Button>
						</form>
						{#if messageFor('question-add')}
							<p class={feedbackClass('question-add')} role="status">
								{messageFor('question-add')}
							</p>
						{/if}
					</Card.Content>
				</Card.Root>
			</section>
		{/if}
	{/if}
	<div class="flex justify-between">
		<Button
			type="button"
			variant="secondary"
			disabled={step === 0}
			onclick={() => {
				step = Math.max(0, step - 1);
				preview = false;
			}}><ChevronLeftIcon size={16} aria-hidden="true" /> Anterior</Button
		><Button
			type="button"
			disabled={step === steps.length - 1}
			onclick={() => {
				step = Math.min(steps.length - 1, step + 1);
				preview = false;
			}}>Siguiente <ChevronRightIcon size={16} aria-hidden="true" /></Button
		>
	</div>
</div>
