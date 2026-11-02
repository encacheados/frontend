<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import { Label } from '#lib/components/ui/label/index.ts';
	import { assignCourseInstructor } from '#lib/services/course-assignment.ts';
	import type { AssignInstructorResponse } from '#lib/types/course-assignment.ts';
	import type { WorkspaceCourse } from '#lib/types/course-management.ts';
	import type { WorkspaceMember } from '#lib/types/workspace-members.ts';

	let {
		endpoint,
		courses,
		members,
		onassigned
	}: {
		endpoint: string;
		courses: WorkspaceCourse[];
		members: WorkspaceMember[];
		onassigned: (assignment: AssignInstructorResponse) => void;
	} = $props();

	let courseId = $state('');
	let instructorId = $state('');
	let reviewing = $state(false);
	let submitting = $state(false);
	let feedback = $state('');

	const availableCourses = $derived(
		courses.filter((course) => course.status !== 'retired' && !course.instructor)
	);

	const instructors = $derived(
		members.filter((member) => member.active && member.role === 'instructor')
	);

	const selectedCourse = $derived(courses.find((course) => course.id === courseId));
	const selectedInstructor = $derived(
		instructors.find((instructor) => instructor.id === instructorId)
	);

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (submitting) return;

		feedback = '';

		if (!selectedCourse || !selectedInstructor) {
			feedback = 'Selecciona un curso y un instructor.';
			return;
		}

		if (!reviewing) {
			reviewing = true;
			return;
		}

		submitting = true;

		try {
			const result = await assignCourseInstructor(
				selectedCourse.id,
				{ instructorRut: selectedInstructor.rut },
				endpoint
			);

			if (result.status !== 'assigned') {
				feedback = result.message;
				return;
			}

			courseId = '';
			instructorId = '';
			reviewing = false;
			onassigned(result.assignment);
		} catch {
			feedback = 'No pudimos asignar al instructor. Inténtalo nuevamente.';
		} finally {
			submitting = false;
		}
	}
</script>

<form onsubmit={submit} class="max-w-2xl space-y-6">
	{#if reviewing && selectedCourse && selectedInstructor}
		<div class="space-y-4 rounded-xl border bg-muted/30 p-5">
			<h2 class="font-semibold">Confirma la asignación</h2>

			<dl class="space-y-4 text-sm">
				<div>
					<dt class="text-muted-foreground">Curso</dt>
					<dd class="mt-1 font-medium">{selectedCourse.title}</dd>
				</div>
				<div>
					<dt class="text-muted-foreground">Instructor</dt>
					<dd class="mt-1 font-medium">{selectedInstructor.name}</dd>
					<dd class="text-muted-foreground">{selectedInstructor.rut}</dd>
				</div>
			</dl>

			<p class="text-sm text-muted-foreground">
				Esta persona quedará asignada como instructor del curso.
			</p>
		</div>
	{:else}
		<div class="space-y-2">
			<Label for="instructor-course">Curso</Label>
			<select
				id="instructor-course"
				bind:value={courseId}
				class="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				required
			>
				<option value="" disabled>Selecciona un curso</option>
				{#each availableCourses as course (course.id)}
					<option value={course.id}>{course.title}</option>
				{/each}
			</select>
		</div>

		<div class="space-y-2">
			<Label for="course-instructor">Instructor</Label>
			<select
				id="course-instructor"
				bind:value={instructorId}
				class="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				required
			>
				<option value="" disabled>Selecciona un instructor</option>
				{#each instructors as instructor (instructor.id)}
					<option value={instructor.id}>
						{instructor.name} — {instructor.rut}
					</option>
				{/each}
			</select>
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
