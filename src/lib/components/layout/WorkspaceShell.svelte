<script lang="ts">
	import type { Snippet } from 'svelte';
	import * as Sidebar from '#lib/components/ui/sidebar/index.js';
	import AppSidebar from './AppSidebar.svelte';
	import type { NavigationItem } from './navigation.js';

	let {
		items,
		workspaceName,
		children
	}: {
		items: NavigationItem[];
		workspaceName: string;
		children: Snippet;
	} = $props();
</script>

<Sidebar.Provider>
	<AppSidebar {items} />
	<Sidebar.Inset>
		<header class="flex h-16 shrink-0 items-center gap-3 border-b border-border px-6">
			<Sidebar.Trigger />
			<span class="min-w-0 truncate">{workspaceName}</span>
		</header>

		<div class="flex-1 p-6">
			{@render children()}
		</div>
	</Sidebar.Inset>
</Sidebar.Provider>
