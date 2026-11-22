<script lang="ts">
	import type { PageProps } from './$types';
	import MetricsDashboard from '#lib/components/metrics/MetricsDashboard.svelte';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Mi progreso | Trace</title>
</svelte:head>

<section class="space-y-6">
	<header>
		<h1 class="text-2xl font-bold">Mi progreso</h1>
		<p class="mt-2 text-muted-foreground">
			Consulta tus cursos, los plazos y el avance de tu capacitación.
		</p>
	</header>

	<MetricsDashboard metrics={data.metrics} />
</section>
