<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.ts';
	import BookOpenIcon from '@lucide/svelte/icons/book-open';
	import FilePenLineIcon from '@lucide/svelte/icons/file-pen-line';
	import UsersIcon from '@lucide/svelte/icons/users';
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
	import { Calendar, Day } from '#lib/components/ui/calendar/index.ts';
	import { today, parseDate } from '@internationalized/date';
	import type { DateValue } from '@internationalized/date';
	import TeamComplianceChart from '#lib/components/admin/TeamComplianceChart.svelte';
	import type {
		AdminDashboardSummary,
		CourseDeadline,
		TeamCompliance
	} from '#lib/types/admin-dashboard.ts';

	let {
		userName,
		summary,
		deadlines,
		teamCompliance,
		calendarMonth,
		onCalendarMonthChange
	}: {
		userName: string;
		summary: AdminDashboardSummary;
		deadlines: CourseDeadline[];
		teamCompliance: TeamCompliance[];
		calendarMonth?: string;
		onCalendarMonthChange?: (month: string) => void;
	} = $props();

	let selectedDate = $state<DateValue | undefined>(today('America/Santiago'));
	const visibleMonthStart = $derived(
		calendarMonth ? parseDate(`${calendarMonth}-01`) : today('America/Santiago').set({ day: 1 })
	);
	const selectedDeadlines = $derived(
		deadlines.filter((deadline) => deadline.dueDate === selectedDate?.toString())
	);
</script>

<h1 class="text-2xl">
	Hola, {userName}
</h1>

<p class="mt-2 text-muted-foreground">Este es el resumen de tu espacio de trabajo.</p>
<div class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
	<Card.Root>
		<Card.Header>
			<Card.Title>Cursos activos</Card.Title>
			<Card.Description>Cursos disponibles actualmente.</Card.Description>
			<Card.Action>
				<div
					class="flex size-12 items-center justify-center rounded-xl bg-[var(--primary-container)] text-[var(--on-primary-container)]"
				>
					<BookOpenIcon class="size-8" aria-hidden="true" />
				</div>
			</Card.Action>
		</Card.Header>

		<Card.Content class="mt-auto">
			<p class="text-3xl font-bold">
				{summary.activeCourses}
			</p>
		</Card.Content>
	</Card.Root>
	<Card.Root>
		<Card.Header>
			<Card.Title>En preparación</Card.Title>
			<Card.Description>Cursos pendientes de publicación.</Card.Description>

			<Card.Action>
				<div
					class="flex size-12 items-center justify-center rounded-xl bg-[var(--primary-container)] text-[var(--on-primary-container)]"
				>
					<FilePenLineIcon class="size-8" aria-hidden="true" />
				</div>
			</Card.Action>
		</Card.Header>

		<Card.Content class="mt-auto">
			<p class="text-3xl font-bold">{summary.draftCourses}</p>
		</Card.Content>
	</Card.Root>

	<Card.Root>
		<Card.Header>
			<Card.Title>Personas inscritas</Card.Title>
			<Card.Description>Personas con al menos una inscripción.</Card.Description>

			<Card.Action>
				<div
					class="flex size-12 items-center justify-center rounded-xl bg-[var(--primary-container)] text-[var(--on-primary-container)]"
				>
					<UsersIcon class="size-8" aria-hidden="true" />
				</div>
			</Card.Action>
		</Card.Header>

		<Card.Content class="mt-auto">
			<p class="text-3xl font-bold">{summary.enrolledPeople}</p>
		</Card.Content>
	</Card.Root>

	<Card.Root>
		<Card.Header>
			<Card.Title>Cumplimiento global</Card.Title>
			<Card.Description>Asignaciones obligatorias completadas y vigentes.</Card.Description>

			<Card.Action>
				<div
					class="flex size-12 items-center justify-center rounded-xl bg-[var(--primary-container)] text-[var(--on-primary-container)]"
				>
					<CircleCheckIcon class="size-8" aria-hidden="true" />
				</div>
			</Card.Action>
		</Card.Header>

		<Card.Content class="mt-auto">
			<p class="text-3xl font-bold">
				{summary.compliancePercentage === null ? 'Sin datos' : `${summary.compliancePercentage}%`}
			</p>
		</Card.Content>
	</Card.Root>
</div>
<div class="mt-6 grid items-start gap-4 sm:grid-cols-1 xl:grid-cols-[2fr_1fr]">
	<Card.Root class="mt-6">
		<Card.Header>
			<Card.Title>Cumplimiento de plazos por equipo</Card.Title>
			<Card.Description>Hasta cinco equipos con menor cumplimiento de plazos.</Card.Description>
		</Card.Header>
		<Card.Content class="flex h-72 min-w-0 xl:h-96">
			<TeamComplianceChart teams={teamCompliance} />
		</Card.Content>
	</Card.Root>
	<Card.Root class="mt-6">
		<Card.Header>
			<Card.Title>Vencimientos de cursos</Card.Title>
			<Card.Description>Selecciona una fecha para consultar sus vencimientos.</Card.Description>
		</Card.Header>
		<Card.Content>
			<Calendar
				type="single"
				bind:value={selectedDate}
				placeholder={visibleMonthStart}
				onPlaceholderChange={(date) => {
					const month = date.toString().slice(0, 7);
					if (month !== calendarMonth) onCalendarMonthChange?.(month);
				}}
				locale="es-CL"
				weekStartsOn={1}
				class="mx-auto w-fit"
			>
				{#snippet day({ day })}
					{@const deadlineCount = deadlines.filter(
						(deadline) => deadline.dueDate === day.toString()
					).length}
					<Day
						class={deadlineCount > 0
							? "relative pb-1 after:absolute after:bottom-0.5 after:size-1 after:rounded-full after:bg-current after:content-['']"
							: 'pb-1'}
						title={deadlineCount > 0
							? `${deadlineCount} vencimiento${deadlineCount === 1 ? '' : 's'}`
							: undefined}
					/>
				{/snippet}
			</Calendar>
			<div class="mt-6" aria-live="polite">
				<h4 class="font-bold">Vencimientos de la fecha seleccionada</h4>
				{#if !selectedDate}
					<p class="mt-2 text-muted-foreground">Selecciona una fecha en el calendario.</p>
				{:else if selectedDeadlines.length === 0}
					<p class="mt-2 text-muted-foreground">No hay vencimientos para esta fecha.</p>
				{:else}
					<ul class="mt-3 space-y-2">
						{#each selectedDeadlines as deadline (deadline.id)}
							<li class="rounded-lg border border-border p-3">{deadline.courseName}</li>
						{/each}
					</ul>
				{/if}
			</div>
		</Card.Content>
	</Card.Root>
</div>
