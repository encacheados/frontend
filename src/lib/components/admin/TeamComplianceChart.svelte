<script lang="ts">
	import { BarChart } from 'layerchart';
	import * as Chart from '#lib/components/ui/chart/index.ts';
	import type { TeamCompliance } from '#lib/types/admin-dashboard.ts';

	let { teams }: { teams: TeamCompliance[] } = $props();

	const visibleTeams = $derived(
		teams
			.filter(
				(team): team is TeamCompliance & { compliancePercentage: number } =>
					typeof team.compliancePercentage === 'number'
			)
			.sort((a, b) => a.compliancePercentage - b.compliancePercentage)
			.slice(0, 5)
	);

	let chartWidth = $state(0);

	const labelLimit = $derived(
		Math.max(4, Math.floor((chartWidth - 64) / Math.max(visibleTeams.length, 1) / 8) - 2)
	);

	const chartConfig = {
		compliancePercentage: {
			label: 'Cumplimiento de plazos',
			color: 'var(--primary)'
		}
	} satisfies Chart.ChartConfig;
</script>

<div bind:clientWidth={chartWidth} class="flex min-h-72 min-w-0 w-full flex-1">
	<Chart.Container config={chartConfig} class="min-h-72 w-full flex-1 aspect-auto">
		<BarChart
			data={visibleTeams}
			x="teamName"
			y="compliancePercentage"
			yDomain={[0, 100]}
			yNice={false}
			props={{
				xAxis: {
					format: (value) => {
						const name = String(value);

						return name.length > labelLimit ? `${name.slice(0, labelLimit - 1)}…` : name;
					}
				},
				yAxis: {
					format: (value) => `${value}%`
				}
			}}
			series={[
				{
					key: 'compliancePercentage',
					label: 'Cumplimiento de plazos',
					color: chartConfig.compliancePercentage.color
				}
			]}
		>
			{#snippet tooltip()}
				<Chart.Tooltip>
					{#snippet formatter({ value, name })}
						<div class="flex items-center justify-between gap-4">
							<span class="text-muted-foreground">{name}</span>
							<span class="font-bold">{value}%</span>
						</div>
					{/snippet}
				</Chart.Tooltip>
			{/snippet}
		</BarChart>
	</Chart.Container>
</div>
