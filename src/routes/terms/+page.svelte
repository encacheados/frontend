<script lang="ts">
	import traceLogo from '#lib/assets/favicon.svg';
	import { resolve } from '$app/paths';

	const sections = [
		{
			id: 'servicio',
			title: '1. El servicio',
			text: 'Trace es una plataforma para organizar experiencias de aprendizaje y colaboración en equipos. Sus funciones pueden incluir la creación y asignación de cursos, el seguimiento del progreso y la gestión de espacios de trabajo. Las funciones disponibles pueden variar según el plan contratado y la configuración de cada organización.'
		},
		{
			id: 'cuenta',
			title: '2. Tu cuenta',
			text: 'Debes entregar información correcta al crear una cuenta y mantenerla actualizada. Eres responsable de proteger tus credenciales y de la actividad realizada desde tu cuenta. Si sospechas que alguien accedió sin autorización, avísanos cuanto antes. Las cuentas de una organización pueden estar sujetas a las políticas y a la administración de esa organización.'
		},
		{
			id: 'uso',
			title: '3. Uso aceptable',
			text: 'Utiliza Trace de forma lícita y respetuosa. No debes interferir con la seguridad o el funcionamiento de la plataforma, intentar acceder a cuentas o datos ajenos, introducir código malicioso ni usar el servicio para vulnerar derechos de otras personas. Podemos investigar usos que incumplan estas condiciones.'
		},
		{
			id: 'contenido',
			title: '4. Contenido y propiedad intelectual',
			text: 'Conservas los derechos sobre el contenido que incorporas a Trace. Nos autorizas a alojarlo y procesarlo únicamente en la medida necesaria para prestar y mantener el servicio. Trace y sus elementos —incluidos su marca, diseño y software— pertenecen a sus respectivos titulares y no se transfieren al usar la plataforma.'
		},
		{
			id: 'disponibilidad',
			title: '5. Disponibilidad y cambios',
			text: 'Trabajamos para mantener Trace disponible y seguro, aunque el servicio puede interrumpirse temporalmente por mantenimiento o circunstancias fuera de nuestro control. Podemos actualizar funciones y estas condiciones; cuando un cambio sea relevante, procuraremos comunicarlo por un medio apropiado.'
		},
		{
			id: 'terminacion',
			title: '6. Suspensión y cierre',
			text: 'Puedes dejar de utilizar Trace y solicitar el cierre de tu cuenta. También podemos restringir o suspender el acceso cuando sea necesario para proteger el servicio, cumplir la ley o responder a un incumplimiento de estas condiciones. La organización que administra tu espacio de trabajo puede gestionar el acceso de sus integrantes.'
		},
		{
			id: 'responsabilidad',
			title: '7. Responsabilidad',
			text: 'Trace se proporciona con el alcance permitido por la legislación aplicable. Nada de estas condiciones limita derechos que por ley no puedan limitarse. En la medida permitida, no respondemos por daños indirectos ni por interrupciones atribuibles a factores ajenos a nuestro control.'
		},
		{
			id: 'contacto',
			title: '8. Contacto',
			text: 'Si tienes preguntas sobre estas condiciones, ponte en contacto con el equipo de Trace a través de los canales de soporte disponibles en tu espacio de trabajo.'
		}
	];
</script>

<svelte:head>
	<title>Términos de servicio | Trace</title>
	<meta name="description" content="Consulta los términos de servicio de Trace." />
</svelte:head>

<div class="min-h-screen bg-background px-5 py-8 text-foreground sm:px-8 lg:py-12">
	<header class="mx-auto flex w-full max-w-5xl items-center justify-between">
		<a
			class="inline-flex items-center gap-2.5 text-xl font-bold text-foreground no-underline"
			href={resolve('/')}
			aria-label="Trace, inicio"
		>
			<img src={traceLogo} alt="" class="size-9" /><span>Trace</span>
		</a>
		<a
			class="text-sm font-semibold text-primary underline-offset-4 hover:underline"
			href={resolve('/login')}>Volver al inicio de sesión</a
		>
	</header>

	<main
		class="mx-auto mt-12 grid w-full max-w-5xl gap-8 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-14"
	>
		<article class="min-w-0">
			<div class="mb-10 border-b border-border pb-8">
				<p class="mb-3 text-sm font-bold uppercase tracking-[0.14em] text-primary">
					Información legal
				</p>
				<h1 class="m-0 text-4xl font-bold tracking-tight sm:text-5xl">Términos de servicio</h1>
				<p class="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
					Estas condiciones explican las reglas para utilizar Trace. Al crear una cuenta o usar la
					plataforma, aceptas estos términos.
				</p>
				<p class="mt-5 text-sm text-muted-foreground">
					Última actualización: 23 de noviembre de 2026
				</p>
			</div>

			<div class="space-y-8">
				{#each sections as section (section.id)}
					<section id={section.id} class="scroll-mt-8">
						<h2 class="mb-2 text-xl font-bold tracking-tight">{section.title}</h2>
						<p class="m-0 leading-7 text-muted-foreground">{section.text}</p>
					</section>
				{/each}
			</div>
			<p class="mt-12 border-t border-border pt-6 text-sm leading-relaxed text-muted-foreground">
				Este documento describe las condiciones generales de uso de Trace. Las condiciones
				específicas acordadas con tu organización pueden complementar estos términos.
			</p>
		</article>

		<aside class="h-fit rounded-xl border border-border/70 bg-card p-5 lg:sticky lg:top-8">
			<h2 class="mb-4 text-base font-bold">En esta página</h2>
			<nav aria-label="Secciones de los términos" class="grid gap-3 text-sm">
				{#each sections as section (section.id)}
					<a
						class="text-muted-foreground no-underline hover:text-primary hover:underline"
						href="#{section.id}">{section.title.replace(/^\d+\. /, '')}</a
					>
				{/each}
			</nav>
			<div class="mt-6 border-t border-border pt-5 text-sm leading-relaxed text-muted-foreground">
				¿Buscas información sobre tus datos?
				<a
					class="font-semibold text-primary underline-offset-4 hover:underline"
					href={resolve('/privacy')}>Lee nuestra política de privacidad</a
				>.
			</div>
		</aside>
	</main>

	<footer
		class="mx-auto mt-16 flex w-full max-w-5xl flex-wrap justify-between gap-3 border-t border-border pt-6 text-sm text-muted-foreground"
	>
		<span>© 2026 Trace</span>
		<a class="underline-offset-4 hover:text-primary hover:underline" href={resolve('/privacy')}
			>Política de privacidad</a
		>
	</footer>
</div>
