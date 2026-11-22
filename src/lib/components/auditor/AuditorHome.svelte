<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.ts';

	let { userName }: { userName: string } = $props();
</script>

<svelte:head>
	<title>Inicio | Trace</title>
</svelte:head>

<section class="space-y-6">
	<header>
		<h1 class="text-2xl font-bold">Hola, {userName}</h1>
		<p class="mt-2 text-muted-foreground">Bienvenido a tu espacio de auditorías.</p>
	</header>

	<Card.Root class="border-border/60">
		<Card.Header>
			<Card.Title>Mis auditorías</Card.Title>
			<Card.Description>
				Aquí podrás consultar el historial y los resultados de las auditorías que te asignen.
			</Card.Description>
		</Card.Header>
	</Card.Root>
</section>
