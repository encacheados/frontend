<script lang="ts">
	import traceLogo from '#lib/assets/favicon.svg';
	import { resolve } from '$app/paths';

	const sections = [
		{
			id: 'responsable',
			title: '1. Quién trata tus datos',
			text: 'Trace utiliza los datos necesarios para ofrecer la plataforma de aprendizaje y colaboración. Si accedes mediante una cuenta de una organización, esa organización puede definir qué información se incorpora y cómo se administra dentro de su espacio de trabajo.'
		},
		{
			id: 'datos',
			title: '2. Qué información recopilamos',
			text: 'Podemos tratar los datos de cuenta que proporcionas, como nombre, correo electrónico y RUT; la información necesaria para autenticarte; los datos que tu organización incorpora al espacio de trabajo; y la actividad relacionada con cursos, asignaciones y progreso. También se generan datos técnicos básicos para mantener la seguridad y el funcionamiento del servicio.'
		},
		{
			id: 'uso',
			title: '3. Para qué usamos la información',
			text: 'Usamos la información para crear y administrar cuentas, habilitar espacios de trabajo, asignar cursos, registrar avances, prestar soporte, proteger la plataforma y cumplir obligaciones legales. No utilizamos los datos de aprendizaje para fines ajenos a la prestación de Trace sin una base adecuada.'
		},
		{
			id: 'base',
			title: '4. Fundamento y control organizacional',
			text: 'Tratamos los datos según corresponda para prestar el servicio, cumplir obligaciones aplicables, proteger la seguridad de Trace o atender instrucciones de la organización que administra tu espacio. Tu organización puede definir quién ve la información de actividad y progreso asociada a ese espacio.'
		},
		{
			id: 'compartir',
			title: '5. Cuándo compartimos datos',
			text: 'No vendemos tus datos personales. Podemos compartirlos con proveedores que nos ayudan a operar Trace, bajo instrucciones y medidas de protección apropiadas; con la organización que administra tu cuenta; o cuando sea necesario para cumplir la ley, proteger derechos o responder a una solicitud válida.'
		},
		{
			id: 'retencion',
			title: '6. Conservación y seguridad',
			text: 'Conservamos la información durante el tiempo necesario para prestar el servicio, atender los fines descritos y cumplir obligaciones aplicables. Aplicamos medidas razonables de seguridad para proteger los datos; ningún sistema puede garantizar seguridad absoluta.'
		},
		{
			id: 'derechos',
			title: '7. Tus opciones y derechos',
			text: 'Puedes solicitar acceso, corrección o eliminación de tus datos personales, sujeto a la legislación aplicable y a las obligaciones de conservación. Si tu cuenta pertenece a una organización, contacta primero a su administrador para gestionar la información del espacio de trabajo. También puedes escribir al equipo de Trace por los canales de soporte disponibles.'
		},
		{
			id: 'cambios',
			title: '8. Cambios en esta política',
			text: 'Podemos actualizar esta política cuando cambien el servicio o nuestras prácticas. Indicaremos la fecha de la última actualización y, si los cambios son relevantes, procuraremos comunicarlos por un medio apropiado.'
		},
		{
			id: 'contacto',
			title: '9. Contacto',
			text: 'Para consultas sobre privacidad o solicitudes relacionadas con tus datos, ponte en contacto con el equipo de Trace a través de los canales de soporte disponibles en tu espacio de trabajo.'
		}
	];
</script>

<svelte:head>
	<title>Política de privacidad | Trace</title>
	<meta name="description" content="Conoce cómo Trace trata y protege tu información personal." />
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
					Tu información, con claridad
				</p>
				<h1 class="m-0 text-4xl font-bold tracking-tight sm:text-5xl">Política de privacidad</h1>
				<p class="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
					Aquí te contamos qué información trata Trace, para qué la usamos y qué opciones tienes
					sobre tus datos.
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
				La información de tu espacio de trabajo puede estar sujeta también a las políticas de
				privacidad de la organización que te dio acceso a Trace.
			</p>
		</article>

		<aside class="h-fit rounded-xl border border-border/70 bg-card p-5 lg:sticky lg:top-8">
			<h2 class="mb-4 text-base font-bold">En esta página</h2>
			<nav aria-label="Secciones de la política de privacidad" class="grid gap-3 text-sm">
				{#each sections as section (section.id)}
					<a
						class="text-muted-foreground no-underline hover:text-primary hover:underline"
						href="#{section.id}">{section.title.replace(/^\d+\. /, '')}</a
					>
				{/each}
			</nav>
			<div class="mt-6 border-t border-border pt-5 text-sm leading-relaxed text-muted-foreground">
				Consulta también las
				<a
					class="font-semibold text-primary underline-offset-4 hover:underline"
					href={resolve('/terms')}>condiciones de uso de Trace</a
				>.
			</div>
		</aside>
	</main>

	<footer
		class="mx-auto mt-16 flex w-full max-w-5xl flex-wrap justify-between gap-3 border-t border-border pt-6 text-sm text-muted-foreground"
	>
		<span>© 2026 Trace</span>
		<a class="underline-offset-4 hover:text-primary hover:underline" href={resolve('/terms')}
			>Términos de servicio</a
		>
	</footer>
</div>
