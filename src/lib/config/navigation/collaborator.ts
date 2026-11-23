import HouseIcon from '@lucide/svelte/icons/house';
import ChartIcon from '@lucide/svelte/icons/chart-no-axes-column';
import GraduationCapIcon from '@lucide/svelte/icons/graduation-cap';
import type { NavigationItem } from '#lib/components/layout/navigation.ts';

export function getCollaboratorNavigation(workspaceId: string): NavigationItem[] {
	return [
		{
			id: 'home',
			label: 'Inicio',
			href: `workspaces/${encodeURIComponent(workspaceId)}`,
			icon: HouseIcon
		},
		{
			id: 'progress',
			label: 'Mi progreso',
			href: `workspaces/${encodeURIComponent(workspaceId)}/progress`,
			icon: ChartIcon
		},
		{
			id: 'certificates',
			label: 'Mis certificados',
			href: `workspaces/${encodeURIComponent(workspaceId)}/certificates`,
			icon: GraduationCapIcon
		}
	];
}
