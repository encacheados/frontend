<script lang="ts">
	import { resolve } from '$app/paths';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import * as Tabs from '#lib/components/ui/tabs/index.ts';
	import * as Card from '#lib/components/ui/card/index.ts';
	import AssignInstructorForm from '#lib/components/admin/AssignInstructorForm.svelte';
	import type { AssignInstructorResponse } from '#lib/types/course-assignment.ts';
	import AssignTeamCourseForm from '#lib/components/admin/AssignTeamCourseForm.svelte';
	import type { AssignCourseToTeamResponse } from '#lib/types/course-assignment.ts';
	import type { MockCourseAssignment } from '#lib/services/course-assignment.ts';
	import type { PageProps } from './$types';

	let { data, params }: PageProps = $props();

	let previousAssignments = $state<MockCourseAssignment[]>([]);
	let teamSuccess = $state('');

	function handleTeamAssigned(assignment: AssignCourseToTeamResponse, createdUserIds: string[]) {
		previousAssignments = [
			...previousAssignments,
			...createdUserIds.map((userId) => ({
				courseId: assignment.courseId,
				userId
			}))
		];

		teamSuccess =
			`Asignaciones creadas: ${assignment.createdAssignmentsCount}. ` +
			`Personas que ya tenían el curso: ${assignment.skippedAssignmentsCount}.`;
	}

	let assignedInstructors = $state<AssignInstructorResponse[]>([]);
	let instructorSuccess = $state('');

	const courses = $derived(
		data.courseList.courses.map((course) => {
			const assignment = assignedInstructors.find((item) => item.courseId === course.id);

			return assignment
				? {
						...course,
						instructor: { ...assignment.instructor, status: 'active' as const }
					}
				: course;
		})
	);

	function handleInstructorAssigned(assignment: AssignInstructorResponse) {
		assignedInstructors = [...assignedInstructors, assignment];
		instructorSuccess = `${assignment.instructor.name} fue asignado al curso correctamente.`;
	}

	const availableCourses = $derived(
		courses.filter((course) => course.status !== 'retired' && !course.instructor)
	);

	const instructors = $derived(
		data.members.filter((member) => member.active && member.role === 'instructor')
	);

	const publishedCourses = $derived(courses.filter((course) => course.status === 'published'));
</script>

<svelte:head>
	<title>Asignar curso | Trace</title>
</svelte:head>

<section class="space-y-6">
	<a
		href={resolve('/workspaces/[workspaceId]/courses', {
			workspaceId: params.workspaceId
		})}
		class="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary"
	>
		<ArrowLeftIcon class="size-4" aria-hidden="true" />
		Volver a Cursos
	</a>

	<header>
		<h1 class="text-2xl font-bold">Asignar curso</h1>
		<p class="mt-2 text-muted-foreground">
			Asigna un instructor para preparar un curso o un curso publicado a un equipo.
		</p>
	</header>

	<Tabs.Root value="instructor" orientation="horizontal" class="flex-col gap-6">
		<Tabs.List
			aria-label="Tipo de asignación"
			class="h-auto! w-full justify-start gap-4 rounded-none border-b border-border bg-transparent p-0 sm:gap-6"
		>
			<Tabs.Trigger
				value="instructor"
				class="h-auto flex-none rounded-none border-0 border-b-2 border-transparent px-2 py-4 text-sm font-medium shadow-none! hover:text-primary aria-selected:border-primary! aria-selected:bg-transparent! aria-selected:text-primary!"
			>
				Instructor
			</Tabs.Trigger>

			<Tabs.Trigger
				value="team"
				class="h-auto flex-none rounded-none border-0 border-b-2 border-transparent px-2 py-4 text-sm font-medium shadow-none! hover:text-primary aria-selected:border-primary! aria-selected:bg-transparent! aria-selected:text-primary!"
			>
				Equipo de colaboradores
			</Tabs.Trigger>
		</Tabs.List>

		<Tabs.Content value="instructor">
			<div role="status" aria-live="polite" aria-atomic="true" class="mb-4">
				{#if instructorSuccess}
					<p class="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm">
						{instructorSuccess}
					</p>
				{/if}
			</div>
			<Card.Root>
				<Card.Header>
					<Card.Title>Asignar instructor</Card.Title>
					<Card.Description>
						Selecciona un curso sin instructor y una persona con este rol en el workspace.
					</Card.Description>
				</Card.Header>

				<Card.Content>
					{#if availableCourses.length === 0}
						<p class="text-sm text-muted-foreground">
							No hay cursos disponibles sin instructor. Crea primero un curso.
						</p>
					{:else if instructors.length === 0}
						<p class="text-sm text-muted-foreground">
							No hay instructores activos. Agrega primero una persona con ese rol en Gestión de
							usuarios.
						</p>
					{:else}
						<AssignInstructorForm
							{courses}
							members={data.members}
							onassigned={handleInstructorAssigned}
						/>
					{/if}
				</Card.Content>
			</Card.Root>
		</Tabs.Content>

		<Tabs.Content value="team">
			<div role="status" aria-live="polite" aria-atomic="true" class="mb-4">
				{#if teamSuccess}
					<p class="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm">
						{teamSuccess}
					</p>
				{/if}
			</div>
			<Card.Root>
				<Card.Header>
					<Card.Title>Asignar curso a un equipo</Card.Title>
					<Card.Description>
						El curso se asignará a los colaboradores activos que formen parte del equipo.
					</Card.Description>
				</Card.Header>

				<Card.Content>
					{#if publishedCourses.length === 0}
						<p class="text-sm text-muted-foreground">
							No hay cursos publicados disponibles para asignar.
						</p>
					{:else if data.teamList.teams.length === 0}
						<p class="text-sm text-muted-foreground">
							No hay equipos disponibles. Crea primero uno en Gestión de usuarios.
						</p>
					{:else}
						<AssignTeamCourseForm
							{courses}
							teams={data.teamList.teams}
							members={data.members}
							{previousAssignments}
							onassigned={handleTeamAssigned}
						/>
					{/if}
				</Card.Content>
			</Card.Root>
		</Tabs.Content>
	</Tabs.Root>
</section>
