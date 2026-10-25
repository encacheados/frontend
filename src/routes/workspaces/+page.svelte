<script lang="ts">
	import type { PageProps } from './$types';
	import * as Card from '#lib/components/ui/card/index.ts';
	import { ArrowRight, CalendarDays, Users, Layers } from '@lucide/svelte';

	let { data }: PageProps = $props();
</script>

<main class="mx-auto w-full max-w-7xl px-6 py-10 sm:px-8 lg:px-10 lg:py-14">
	<header class="mb-8 flex flex-col gap-2 sm:mb-10">
		<p class="text-primary text-sm font-bold tracking-wide uppercase">Bienvenido</p>
		<h1 class="text-3xl sm:text-4xl">Mis espacios de trabajo</h1>
		<p class="text-muted-foreground max-w-2xl text-base">
			Accede a todos tus cursos y colabora con tu equipo.
		</p>
	</header>

	{#if data.workspaces.length}
		<section class="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-label="Espacios de trabajo">
			{#each data.workspaces as workspace (workspace.id)}
				<a
					href="/workspaces/{workspace.id}"
					class="workspace-link group rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
				>
					<Card.Root class="workspace-card h-full group-hover:border-primary/40 group-hover:shadow-lg group-focus-visible:border-primary">
						<Card.Header class="pb-3">
							<div class="mb-4 flex items-start justify-between gap-3">
								<div class="workspace-mark" aria-hidden="true"><Layers size={21} strokeWidth={1.8} /></div>
								<span class="role-badge">{workspace.role}</span>
							</div>
							<Card.Title class="text-xl leading-tight">{workspace.name}</Card.Title>
							<Card.Description class="line-clamp-2 min-h-10 text-sm leading-5">
								{workspace.description}
							</Card.Description>
						</Card.Header>
						<Card.Content class="flex-1">
							<div class="workspace-stats">
								<div class="stat-item">
									<Users size={16} aria-hidden="true" />
									<span><strong>{workspace.members}</strong> miembros</span>
								</div>
								<div class="stat-item">
									<span class="version-mark" aria-hidden="true">v</span>
									<span>Versión <strong>{workspace.version}</strong></span>
								</div>
							</div>
						</Card.Content>
						<Card.Footer class="workspace-footer">
							<span class="published-date"><CalendarDays size={15} aria-hidden="true" /> Publicado el {workspace.published_at}</span>
							<span class="open-link">Abrir <ArrowRight size={17} aria-hidden="true" /></span>
						</Card.Footer>
					</Card.Root>
				</a>
			{/each}
		</section>
	{:else}
		<Card.Root variant="subtle" class="items-center px-6 py-12 text-center">
			<div class="workspace-mark mb-4" aria-hidden="true"><Layers size={21} /></div>
			<Card.Title>Aún no tienes espacios de trabajo</Card.Title>
			<Card.Description class="mt-2">Cuando te inviten a un espacio, aparecerá aquí.</Card.Description>
		</Card.Root>
	{/if}
</main>

<style>
	.workspace-link { display: block; color: inherit; text-decoration: none; }
	.workspace-card { border-color: var(--outline-variant); box-shadow: 0 2px 8px color-mix(in srgb, var(--on-surface) 5%, transparent); }
	.workspace-mark { display: grid; width: 2.75rem; height: 2.75rem; place-items: center; border-radius: 0.85rem; background: var(--primary-container); color: var(--on-primary-container); }
	.role-badge { display: inline-flex; align-items: center; min-height: 1.75rem; padding: 0.25rem 0.65rem; border: 1px solid var(--outline-variant); border-radius: var(--radius-pill); background: var(--surface-container-low); color: var(--on-surface-variant); font-size: 0.75rem; font-weight: 700; white-space: nowrap; }
	.workspace-stats { display: flex; flex-wrap: wrap; gap: 0.75rem 1.25rem; color: var(--on-surface-variant); font-size: 0.8125rem; }
	.stat-item { display: inline-flex; align-items: center; gap: 0.45rem; }
	.stat-item svg { color: var(--primary); }
	.stat-item strong { color: var(--on-surface); }
	.version-mark { display: grid; width: 1rem; height: 1rem; place-items: center; border: 1px solid currentColor; border-radius: 50%; color: var(--primary); font-size: 0.625rem; font-weight: 700; }
	.workspace-footer { justify-content: space-between; gap: 0.75rem; }
	.published-date, .open-link { display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.75rem; }
	.published-date { color: var(--on-surface-variant); }
	.open-link { color: var(--primary); font-size: 0.875rem; font-weight: 700; transition: gap 150ms ease; }
	.workspace-link:hover .open-link { gap: 0.65rem; }
	@media (prefers-reduced-motion: reduce) { .workspace-card, .open-link { transition: none; } }
</style>
