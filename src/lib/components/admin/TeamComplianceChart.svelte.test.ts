import '../../../app.css';
import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import TeamComplianceChart from './TeamComplianceChart.svelte';

describe('Resumen de cumplimiento por equipo', () => {
	it('muestra solo los cinco equipos con menor cumplimiento y conserva los datos de entrada', async () => {
		await page.viewport(1440, 900);
		const teams = [
			{ teamId: 'a', teamName: 'Alfa', compliancePercentage: 80 },
			{ teamId: 'b', teamName: 'Beta', compliancePercentage: 20 },
			{ teamId: 'c', teamName: 'Gama', compliancePercentage: 95 },
			{ teamId: 'd', teamName: 'Delta', compliancePercentage: 0 },
			{ teamId: 'e', teamName: 'Eco', compliancePercentage: 50 },
			{ teamId: 'f', teamName: 'Foxt', compliancePercentage: 60 }
		];
		const original = structuredClone(teams);
		const screen = await render(TeamComplianceChart, { teams });

		for (const name of ['Delta', 'Beta', 'Eco', 'Foxt', 'Alfa']) {
			await expect.element(screen.getByText(name, { exact: true })).toBeVisible();
		}
		await expect.element(screen.getByText('Gama', { exact: true })).not.toBeInTheDocument();
		const labels = Array.from(document.querySelectorAll('svg text'))
			.map((element) => element.textContent)
			.filter((text) => teams.some((team) => team.teamName === text));
		expect(labels).toEqual(['Delta', 'Beta', 'Eco', 'Foxt', 'Alfa']);
		expect(teams).toEqual(original);
	});
});
