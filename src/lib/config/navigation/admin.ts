import HouseIcon from '@lucide/svelte/icons/house';
import UsersIcon from '@lucide/svelte/icons/users';
import GraduationCapIcon from '@lucide/svelte/icons/graduation-cap';
import ChartIcon from '@lucide/svelte/icons/chart-no-axes-column';
import ClipboardCheckIcon from '@lucide/svelte/icons/clipboard-check';
import type { NavigationItem } from '#lib/components/layout/navigation.js';

export function getAdminNavigation(workspaceId: string): NavigationItem[] {
	return [
		{
			id: 'home',
			label: 'Inicio',
			href: `workspaces/${encodeURIComponent(workspaceId)}/admin`,
			icon: HouseIcon
		},
		{
			id: 'people',
			label: 'Personas',
			icon: UsersIcon
		},
		{
			id: 'instructors',
			label: 'Instructores',
			icon: GraduationCapIcon
		},
		{
			id: 'metrics',
			label: 'Métricas',
			icon: ChartIcon
		},
		{
			id: 'audit',
			label: 'Auditoría',
			icon: ClipboardCheckIcon
		}
	];
}
