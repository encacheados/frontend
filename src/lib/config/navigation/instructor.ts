import HouseIcon from '@lucide/svelte/icons/house';
import type { NavigationItem } from '#lib/components/layout/navigation.ts';

export function getInstructorNavigation(workspaceId: string): NavigationItem[] {
	return [
		{
			id: 'home',
			label: 'Inicio',
			href: `workspaces/${encodeURIComponent(workspaceId)}`,
			icon: HouseIcon
		}
	];
}
