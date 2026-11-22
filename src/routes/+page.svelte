<script lang="ts">
	import { resolve } from '$app/paths';
	import { CalendarDays, GraduationCap, ShieldCheck } from '@lucide/svelte';
	import mountainPhoto from '#lib/assets/trace-landing-routeburn.jpg?enhanced';

	const features = [
		{
			icon: GraduationCap,
			title: 'Capacitaciones',
			description: 'Organiza tus cursos y asigna a cada equipo las capacitaciones que necesita.'
		},
		{
			icon: CalendarDays,
			title: 'Seguimiento de plazos',
			description: 'Revisa el avance de tus equipos y consulta las fechas de vencimiento.'
		},
		{
			icon: ShieldCheck,
			title: 'Registros para auditoría',
			description: 'Conserva un historial de las capacitaciones para respaldar tus auditorías.'
		}
	];
</script>

<svelte:head>
	<meta
		name="description"
		content="Organiza cursos y revisa el avance y los plazos de capacitación de tus equipos con Trace."
	/>
</svelte:head>

<header class="bg-background">
	<div class="flex min-h-18 items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
		<a href={resolve('/')} class="inline-flex items-center gap-2.5 text-xl font-bold">
			<span
				class="grid size-9 place-items-center rounded-sm bg-primary text-primary-foreground"
				aria-hidden="true">T</span
			>
			Trace
		</a>
		<nav aria-label="Navegación principal">
			<a
				href="#sobre-trace"
				class="inline-flex min-h-10 items-center rounded-sm border border-border px-3 py-2 text-sm font-semibold text-primary no-underline transition-colors hover:border-primary hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
			>
				Sobre Trace
			</a>
		</nav>
	</div>
</header>

<main>
	<section
		aria-labelledby="landing-title"
		class="relative isolate grid min-h-112 place-items-center overflow-hidden bg-slate-900 px-6 py-16 text-center text-white sm:min-h-128"
	>
		<enhanced:img
			src={mountainPhoto}
			alt="Imagen de aterrizaje"
			sizes="100vw"
			fetchpriority="high"
			class="absolute inset-0 -z-20 size-full object-cover object-[center_53%]"
		/>
		<div class="absolute inset-0 -z-10 bg-slate-950/60" aria-hidden="true"></div>
		<div class="w-full max-w-3xl">
			<h1
				id="landing-title"
				class="mx-auto max-w-[22ch] font-heading text-[clamp(1.875rem,4vw,3rem)] leading-[1.12] font-bold tracking-tight text-balance"
			>
				Capacitación y seguimiento para tus equipos
			</h1>
			<p class="mt-4 text-base text-white/95 sm:text-lg">
				Organiza cursos y revisa el avance de tus equipos.
			</p>
			<div class="mx-auto mt-8 grid max-w-xs gap-3 sm:flex sm:max-w-none sm:justify-center">
				<a
					href={resolve('/login')}
					class="inline-flex min-h-11 items-center justify-center rounded-sm bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
				>
					Iniciar sesión
				</a>
				<a
					href={resolve('/register')}
					class="inline-flex min-h-11 items-center justify-center rounded-sm border border-white px-6 py-2.5 text-sm font-semibold hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
				>
					Crear cuenta
				</a>
			</div>
		</div>
	</section>

	<section id="sobre-trace" aria-labelledby="about-title" class="pb-10 text-center md:pb-16">
		<div class="mx-auto max-w-3xl px-6 pt-14 pb-9 sm:pt-18 sm:pb-12">
			<h2 id="about-title" class="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
				Sobre Trace
			</h2>
			<p class="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
				Trace reúne la capacitación de tus equipos, el seguimiento de plazos y el historial de
				cursos en un solo lugar.
			</p>
		</div>
		<div class="bg-[color-mix(in_srgb,var(--primary-container)_40%,var(--background))]">
			<ul
				class="mx-auto grid max-w-6xl divide-y divide-border px-6 py-4 md:grid-cols-3 md:divide-x md:divide-y-0 md:py-12"
			>
				{#each features as feature (feature.title)}
					<li class="px-4 py-7 md:px-7 md:py-2">
						<feature.icon class="mx-auto mb-4 size-10 text-primary" aria-hidden="true" />
						<h3 class="font-heading text-xl font-semibold">{feature.title}</h3>
						<p class="mx-auto mt-2 max-w-xs leading-relaxed text-muted-foreground">
							{feature.description}
						</p>
					</li>
				{/each}
			</ul>
		</div>
	</section>
</main>

<footer class="border-t border-border">
	<div
		class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-5"
	>
		<span class="font-bold">Trace</span>
		<a href="https://www.magnific.com/" class="text-sm text-muted-foreground underline">
			Imagen de wirestock en Magnific
		</a>
	</div>
</footer>
