import HouseIcon from '@lucide/svelte/icons/house';
import UsersIcon from '@lucide/svelte/icons/users';
import GraduationCapIcon from '@lucide/svelte/icons/graduation-cap';
import ChartIcon from '@lucide/svelte/icons/chart-no-axes-column';
import ClipboardCheckIcon from '@lucide/svelte/icons/clipboard-check';
import type { NavigationItem } from '#lib/components/layout/navigation.ts';

export function getAdminNavigation(workspaceId: string): NavigationItem[] {
	return [
		{
			id: 'home',
			label: 'Inicio',
			href: `workspaces/${encodeURIComponent(workspaceId)}`,
			icon: HouseIcon
		},
		{
			id: 'people',
			label: 'Gestión de usuarios',
			href: `workspaces/${encodeURIComponent(workspaceId)}/members`,
			icon: UsersIcon
		},
		{
			id: 'courses',
			label: 'Cursos',
			href: `workspaces/${encodeURIComponent(workspaceId)}/courses`,
			icon: GraduationCapIcon
		},
		{
			id: 'metrics',
			label: 'Métricas',
			href: `workspaces/${encodeURIComponent(workspaceId)}/metrics`,
			icon: ChartIcon
		},
		{
			id: 'audit',
			label: 'Auditoría',
			href: `workspaces/${encodeURIComponent(workspaceId)}/audits`,
			icon: ClipboardCheckIcon
		}
	];
}
