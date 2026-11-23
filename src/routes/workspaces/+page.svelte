<script lang="ts">
	import type { PageProps } from './$types';
	import * as Card from '#lib/components/ui/card/index.ts';
	import { ArrowRight, CalendarDays, Users, Layers } from '@lucide/svelte';
	import { resolve } from '$app/paths';
	import traceLogo from '#lib/assets/favicon.svg';

	let { data }: PageProps = $props();

	function getRole(role: string) {
		switch (role) {
			case 'admin':
				return 'Administrador';
			case 'instructor':
				return 'Instructor';
			case 'collaborator':
				return 'Colaborador';
			case 'auditor':
				return 'Auditor';
		}
	}
</script>

<header class="border-b border-border bg-background">
	<div
		class="mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between gap-4 px-6 sm:px-8 lg:px-10"
	>
		<a
			href={resolve('/')}
			class="inline-flex items-center gap-2 text-lg font-bold"
			aria-label="Trace: ir a la portada"
		>
			<img src={traceLogo} alt="" class="size-8" />
			Trace
		</a>
		<form method="POST" action={resolve('/logout')}>
			<button
				type="submit"
				class="rounded-md px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
			>
				Cerrar sesión
			</button>
		</form>
	</div>
</header>

<main class="mx-auto w-full max-w-7xl px-6 py-10 sm:px-8 lg:px-10 lg:py-14">
	<header class="mb-8 flex flex-col gap-2 sm:mb-10">
		<p class="text-sm font-bold tracking-wide uppercase text-primary">Bienvenido</p>
		<h1 class="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
			Mis espacios de trabajo
		</h1>
		<p class="max-w-2xl text-base text-muted-foreground">
			Accede a todos tus cursos y colabora con tus equipos.
		</p>
	</header>

	{#if data.workspaces.length}
		<section
			class="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3"
			aria-label="Espacios de trabajo"
		>
			{#each data.workspaces as workspace (workspace.id)}
				<a
					href={resolve('/workspaces/[workspaceId]', { workspaceId: workspace.id })}
					class="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
				>
					<Card.Root
						class="h-full border-border/60 shadow-[0_2px_8px_rgba(0,0,0,0.05)] transition-all group-hover:border-primary/40 group-hover:shadow-lg group-focus-visible:border-primary"
					>
						<Card.Header class="pb-3">
							<div class="mb-4 flex items-start justify-between gap-3">
								<div
									class="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary"
									aria-hidden="true"
								>
									<Layers size={21} strokeWidth={1.8} />
								</div>
								<span
									class="inline-flex min-h-7 items-center whitespace-nowrap rounded-full border border-border/60 bg-muted/60 px-2.5 py-1 text-xs font-bold text-muted-foreground"
								>
									{getRole(workspace.role)}
								</span>
							</div>
							<Card.Title class="text-xl leading-tight">{workspace.name}</Card.Title>
							<Card.Description class="line-clamp-2 min-h-10 text-sm leading-5">
								{workspace.companyName}
							</Card.Description>
						</Card.Header>

						<Card.Content class="flex-1">
							<div class="flex flex-wrap gap-x-5 gap-y-3 text-[0.8125rem] text-muted-foreground">
								<div class="inline-flex items-center gap-1.5">
									<Users size={16} class="text-primary" aria-hidden="true" />
									<span>
										<strong class="font-bold text-foreground">{workspace.members}</strong>
										{workspace.members === 1 ? 'miembro' : 'miembros'}
									</span>
								</div>
							</div>
						</Card.Content>

						<Card.Footer class="flex items-center justify-between gap-3">
							<span class="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
								<CalendarDays size={15} aria-hidden="true" /> Publicado el {workspace.createdAt}
							</span>
							<span
								class="inline-flex items-center gap-1.5 text-sm font-bold text-primary transition-[gap] duration-150 group-hover:gap-2.5"
							>
								Abrir <ArrowRight size={17} aria-hidden="true" />
							</span>
						</Card.Footer>
					</Card.Root>
				</a>
			{/each}
		</section>
	{:else}
		<Card.Root variant="subtle" class="flex flex-col items-center px-6 py-12 text-center">
			<div
				class="mb-4 grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary"
				aria-hidden="true"
			>
				<Layers size={21} />
			</div>
			<Card.Title>Aún no tienes espacios de trabajo</Card.Title>
			<Card.Description class="mt-2">
				Cuando te inviten a un espacio, aparecerá aquí.
			</Card.Description>
		</Card.Root>
	{/if}
</main>
