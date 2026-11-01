<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import {
		assignCourseToTeam,
		type MockCourseAssignment
	} from '#lib/services/course-assignment.ts';
	import type { AssignCourseToTeamResponse } from '#lib/types/course-assignment.ts';
	import type { WorkspaceCourse } from '#lib/types/course-management.ts';
	import type { WorkspaceMember } from '#lib/types/workspace-members.ts';
	import type { WorkspaceTeam } from '#lib/types/team-management.ts';

	let {
		courses,
		teams,
		members,
		previousAssignments,
		onassigned
	}: {
		courses: WorkspaceCourse[];
		teams: WorkspaceTeam[];
		members: WorkspaceMember[];
		previousAssignments: MockCourseAssignment[];
		onassigned: (assignment: AssignCourseToTeamResponse, createdUserIds: string[]) => void;
	} = $props();

	let courseId = $state('');
	let teamId = $state('');
	let hasDeadline = $state(false);
	let deadline = $state('');
	let reviewing = $state(false);
	let submitting = $state(false);
	let feedback = $state('');

	const publishedCourses = $derived(courses.filter((course) => course.status === 'published'));

	const selectedCourse = $derived(publishedCourses.find((course) => course.id === courseId));
	const selectedTeam = $derived(teams.find((team) => team.id === teamId));

	function activeCollaborators(team: WorkspaceTeam) {
		return team.members.filter(
			(person) =>
				person.status === 'active' &&
				members.some(
					(member) => member.id === person.id && member.active && member.role === 'collaborator'
				)
		);
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (submitting) return;

		feedback = '';

		if (!selectedCourse || !selectedTeam) {
			feedback = 'Selecciona un curso y un equipo.';
			return;
		}

		if (activeCollaborators(selectedTeam).length === 0) {
			feedback = 'El equipo seleccionado no tiene colaboradores activos.';
			return;
		}

		let dueAt: string | undefined;

		if (hasDeadline) {
			const timestamp = new Date(deadline).getTime();

			if (!Number.isFinite(timestamp) || timestamp <= Date.now()) {
				feedback = 'Selecciona una fecha y hora futuras para el plazo.';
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
				courses,
				teams,
				members,
				previousAssignments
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

			onassigned(result.assignment, result.createdUserIds);
		} catch {
			feedback = 'No pudimos asignar el curso. Inténtalo nuevamente.';
		} finally {
			submitting = false;
		}
	}
</script>

<form onsubmit={submit} class="max-w-2xl space-y-6">
	{#if reviewing && selectedCourse && selectedTeam}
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
						{activeCollaborators(selectedTeam).length} colaboradores activos
					</dd>
				</div>
				<div>
					<dt class="text-muted-foreground">Plazo</dt>
					<dd class="mt-1 font-medium">
						{hasDeadline ? new Date(deadline).toLocaleString('es-CL') : 'Sin plazo'}
					</dd>
				</div>
			</dl>

			<p class="text-sm text-muted-foreground">
				Se asignará a los colaboradores activos del equipo. Las personas que ya tengan el curso
				serán omitidas.
			</p>
		</div>
	{:else}
		<div class="space-y-2">
			<Label for="team-course">Curso publicado</Label>
			<select
				id="team-course"
				bind:value={courseId}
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
				class="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				required
			>
				<option value="" disabled>Selecciona un equipo</option>
				{#each teams as team (team.id)}
					<option value={team.id} disabled={activeCollaborators(team).length === 0}>
						{team.name}
						({activeCollaborators(team).length} colaboradores activos)
					</option>
				{/each}
			</select>
			<p class="text-sm text-muted-foreground">
				Los equipos sin colaboradores activos no se pueden seleccionar.
			</p>
		</div>

		<div class="space-y-3">
			<label class="flex items-center gap-2 text-sm">
				<input type="checkbox" bind:checked={hasDeadline} class="size-4 accent-primary" />
				Definir un plazo para completar el curso
			</label>

			{#if hasDeadline}
				<div class="space-y-2">
					<Label for="assignment-deadline">Fecha y hora límite</Label>
					<Input id="assignment-deadline" type="datetime-local" bind:value={deadline} required />
					<p class="text-sm text-muted-foreground">Se utiliza la zona horaria de tu dispositivo.</p>
				</div>
			{/if}
		</div>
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
