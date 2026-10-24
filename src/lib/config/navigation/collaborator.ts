import HouseIcon from '@lucide/svelte/icons/house';
import BookOpenIcon from '@lucide/svelte/icons/book-open';
import ChartIcon from '@lucide/svelte/icons/chart-no-axes-column';
import GraduationCapIcon from '@lucide/svelte/icons/graduation-cap';
import type { NavigationItem } from '#lib/components/layout/navigation.js';

export function getCollaboratorNavigation(workspaceId: string): NavigationItem[] {
	return [
		{
			id: 'home',
			label: 'Inicio',
			href: `workspaces/${encodeURIComponent(workspaceId)}/collaborator`,
			icon: HouseIcon
		},
		{ id: 'courses', label: 'Mis cursos', icon: BookOpenIcon },
		{ id: 'progress', label: 'Mi progreso', icon: ChartIcon },
		{ id: 'certificates', label: 'Mis certificados', icon: GraduationCapIcon }
	];
}
