<script lang="ts">
	import { resolve } from '$app/paths';
	import MetricsDashboard from '#lib/components/metrics/MetricsDashboard.svelte';
	import type { PageProps } from './$types';

	let { data, params }: PageProps = $props();
	const metricsUrl = $derived(
		resolve('/workspaces/[workspaceId]/metrics', { workspaceId: params.workspaceId })
	);
</script>

<svelte:head><title>Métricas de {data.metrics.member.name} | Trace</title></svelte:head>

<div class="space-y-6">
	<a
		href={metricsUrl}
		class="inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline"
	>
		← Volver a métricas
	</a>
	<header>
		<h1 class="text-2xl font-bold">{data.metrics.member.name}</h1>
		<p class="mt-2 text-muted-foreground">
			{data.metrics.member.status === 'active' ? 'Colaborador activo' : 'Colaborador inactivo'} · {data
				.metrics.member.teams.length
				? data.metrics.member.teams.map((team) => team.name).join(', ')
				: 'Sin equipo'}
		</p>
	</header>
	<MetricsDashboard metrics={data.metrics} />
</div>
