<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import { assignCourseToTeam } from '#lib/services/course-assignment.ts';
	import type {
		AssignableTeamsByCourse,
		AssignCourseToTeamResponse
	} from '#lib/types/course-assignment.ts';
	import type { WorkspaceCourse } from '#lib/types/course-management.ts';
	import type { WorkspaceTeam } from '#lib/types/team-management.ts';

	let {
		endpoint,
		courses,
		teams,
		assignableTeams,
		onassigned
	}: {
		endpoint: string;
		courses: WorkspaceCourse[];
		teams: WorkspaceTeam[];
		assignableTeams: AssignableTeamsByCourse;
		onassigned: (assignment: AssignCourseToTeamResponse) => void;
	} = $props();

	let courseId = $state('');
	let teamId = $state('');
	let hasDeadline = $state(false);
	let deadline = $state('');
	let reviewing = $state(false);
	let submitting = $state(false);
	let feedback = $state('');
	let now = $state(Date.now());
	const minimumDeadline = $derived(
		formatLocalMinute(Math.ceil((now + 86_400_000) / 60_000) * 60_000)
	);
	$effect(() => {
		const timer = setInterval(() => (now = Date.now()), 30_000);
		return () => clearInterval(timer);
	});

	function formatLocalMinute(timestamp: number) {
		const date = new Date(timestamp);
		const pad = (value: number) => String(value).padStart(2, '0');
		return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
	}

	const publishedCourses = $derived(courses.filter((course) => course.status === 'published'));

	const selectedCourse = $derived(publishedCourses.find((course) => course.id === courseId));
	const selectedTeam = $derived(teams.find((team) => team.id === teamId));
	const eligibleTeams = $derived(assignableTeams[courseId] ?? []);
	const selectedEligibility = $derived(eligibleTeams.find((team) => team.teamId === teamId));

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (submitting) return;

		feedback = '';

		if (!selectedCourse || !selectedTeam || !selectedEligibility) {
			feedback = 'Selecciona un curso y un equipo.';
			return;
		}

		let dueAt: string | undefined;

		if (!selectedEligibility.hasCourse && hasDeadline) {
			const timestamp = new Date(deadline).getTime();

			if (!Number.isFinite(timestamp) || timestamp < Date.now() + 86_400_000) {
				feedback = 'Selecciona una fecha y hora con al menos 24 horas de anticipación.';
				return;
			}

			dueAt = new Date(timestamp).toISOString();
		}

		if (!reviewing) {
			reviewing = true;
			return;
		}

		submitting = true;

		try {
			const result = await assignCourseToTeam(
				{
					courseId,
					teamId,
					...(dueAt ? { dueAt } : {})
				},
				endpoint
			);

			if (result.status !== 'assigned') {
				feedback = result.message;
				return;
			}

			courseId = '';
			teamId = '';
			hasDeadline = false;
			deadline = '';
			reviewing = false;

			onassigned(result.assignment);
		} catch {
			feedback = 'No pudimos asignar el curso. Inténtalo nuevamente.';
		} finally {
			submitting = false;
		}
	}
</script>

<form onsubmit={submit} class="max-w-2xl space-y-6">
	{#if reviewing && selectedCourse && selectedTeam && selectedEligibility}
		<div class="space-y-4 rounded-xl border bg-muted/30 p-5">
			<h2 class="font-semibold">Confirma la asignación</h2>

			<dl class="space-y-4 text-sm">
				<div>
					<dt class="text-muted-foreground">Curso</dt>
					<dd class="mt-1 font-medium">{selectedCourse.title}</dd>
				</div>
				<div>
					<dt class="text-muted-foreground">Equipo</dt>
					<dd class="mt-1 font-medium">{selectedTeam.name}</dd>
					<dd class="text-muted-foreground">
						{selectedEligibility.pendingMembersCount}
						{selectedEligibility.pendingMembersCount === 1 ? 'colaborador' : 'colaboradores'} sin este
						curso
					</dd>
				</div>
				<div>
					<dt class="text-muted-foreground">Plazo</dt>
					<dd class="mt-1 font-medium">
						{selectedEligibility.hasCourse
							? selectedEligibility.dueAt
								? new Date(selectedEligibility.dueAt).toLocaleString('es-CL')
								: 'Sin plazo'
							: hasDeadline
								? new Date(deadline).toLocaleString('es-CL')
								: 'Sin plazo'}
					</dd>
				</div>
			</dl>

			<p class="text-sm text-muted-foreground">
				{selectedEligibility.hasCourse
					? selectedEligibility.dueAt
						? 'El equipo ya tiene este curso. Las personas pendientes recibirán el plazo existente.'
						: 'El equipo ya tiene este curso sin plazo. Las personas pendientes recibirán el mismo acceso.'
					: 'Se asignará a los colaboradores activos del equipo. Quienes ya tengan el curso conservarán su progreso y serán omitidos.'}
			</p>
		</div>
	{:else}
		<div class="space-y-2">
			<Label for="team-course">Curso publicado</Label>
			<select
				id="team-course"
				bind:value={courseId}
				onchange={() => {
					teamId = '';
					hasDeadline = false;
					deadline = '';
				}}
				class="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				required
			>
				<option value="" disabled>Selecciona un curso</option>
				{#each publishedCourses as course (course.id)}
					<option value={course.id}>{course.title}</option>
				{/each}
			</select>
		</div>

		<div class="space-y-2">
			<Label for="assignment-team">Equipo</Label>
			<select
				id="assignment-team"
				bind:value={teamId}
				onchange={() => {
					hasDeadline = false;
					deadline = '';
				}}
				class="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				required
			>
				<option value="" disabled>Selecciona un equipo</option>
				{#each eligibleTeams as team (team.teamId)}
					<option value={team.teamId}>
						{team.name}
						({team.pendingMembersCount} pendientes){team.hasCourse ? ' · curso ya asignado' : ''}
					</option>
				{/each}
			</select>
			<p class="text-sm text-muted-foreground">
				{eligibleTeams.length === 0
					? 'No hay equipos disponibles para este curso.'
					: 'Solo aparecen equipos a los que se puede asignar este curso.'}
			</p>
		</div>

		{#if selectedEligibility?.hasCourse}
			<p class="rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">
				Este equipo ya tiene el curso. Las personas pendientes recibirán
				{selectedEligibility.dueAt
					? `el plazo existente: ${new Date(selectedEligibility.dueAt).toLocaleString('es-CL')}.`
					: 'el curso sin plazo.'}
			</p>
		{:else}
			<div class="space-y-3">
				<label class="flex items-center gap-2 text-sm">
					<input type="checkbox" bind:checked={hasDeadline} class="size-4 accent-primary" />
					Definir un plazo para completar el curso
				</label>

				{#if hasDeadline}
					<div class="space-y-2">
						<Label for="assignment-deadline">Fecha y hora límite</Label>
						<Input
							id="assignment-deadline"
							type="datetime-local"
							bind:value={deadline}
							min={minimumDeadline}
							step="60"
							required
							oninvalid={(event) => {
								if (event.currentTarget.validity.rangeUnderflow) {
									event.currentTarget.setCustomValidity(
										'La fecha y hora deben ser al menos 24 horas después de ahora.'
									);
								}
							}}
							oninput={(event) => event.currentTarget.setCustomValidity('')}
						/>
						<p class="text-sm text-muted-foreground">
							Elige una fecha y hora al menos 24 horas después de ahora. Las opciones anteriores
							están deshabilitadas. Se utiliza la zona horaria de tu dispositivo.
						</p>
					</div>
				{/if}
			</div>
		{/if}
	{/if}

	{#if feedback}
		<p role="alert" class="text-sm text-destructive">{feedback}</p>
	{/if}

	<div class="flex flex-wrap justify-end gap-3">
		{#if reviewing}
			<Button
				type="button"
				variant="secondary"
				disabled={submitting}
				onclick={() => {
					reviewing = false;
					feedback = '';
				}}
			>
				Volver
			</Button>
		{/if}

		<Button type="submit" disabled={submitting}>
			{submitting ? 'Asignando…' : reviewing ? 'Confirmar asignación' : 'Continuar'}
		</Button>
	</div>
</form>
