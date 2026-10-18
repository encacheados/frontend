import type { LucideIcon } from '@lucide/svelte';
import type { Path } from '$app/types';

export type NavigationItem = {
	id: string;
	label: string;
	href?: Path;
	icon: LucideIcon;
};
