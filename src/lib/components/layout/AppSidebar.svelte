<script lang="ts">
	import * as Sidebar from '#lib/components/ui/sidebar/index.js';
	import type { NavigationItem } from './navigation.js';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';

	let { items }: { items: NavigationItem[] } = $props();

	const sidebar = Sidebar.useSidebar();

	function closeMobileNavigation() {
		if (sidebar.isMobile) {
			sidebar.setOpenMobile(false);
		}
	}
</script>

<Sidebar.Root collapsible="icon">
	<Sidebar.Header>
		<div class="flex items-center gap-3">
			<span
				class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-foreground font-heading text-xl font-bold text-sidebar"
				aria-hidden="true"
			>
				T
			</span>

			<span class="font-heading text-xl font-bold group-data-[collapsible=icon]:hidden">
				Trace
			</span>

			<span class="sr-only">Trace</span>
		</div>
	</Sidebar.Header>
	<Sidebar.Content>
		<nav aria-label="Navegación del workspace">
			<Sidebar.Group>
				<Sidebar.Menu>
					{#each items as item (item.id)}
						<Sidebar.MenuItem>
							{#if item.href}
								{@const resolvedHref = resolve(item.href)}
								{@const isActive =
									page.url.pathname === new URL(resolvedHref, page.url.href).pathname}
								<Sidebar.MenuButton
									{isActive}
									tooltipContent={item.label}
									onclick={closeMobileNavigation}
								>
									{#snippet child({ props })}
										<a
											{...props}
											href={resolvedHref}
											aria-label={item.label}
											aria-current={isActive ? 'page' : undefined}
										>
											<item.icon aria-hidden="true" />
											<span class="group-data-[collapsible=icon]:hidden">
												{item.label}
											</span>
										</a>
									{/snippet}
								</Sidebar.MenuButton>
							{:else}
								<Sidebar.MenuButton disabled aria-label={`${item.label} (próximamente)`}>
									<item.icon aria-hidden="true" />
									<span class="group-data-[collapsible=icon]:hidden">
										{item.label}
									</span>
								</Sidebar.MenuButton>
							{/if}
						</Sidebar.MenuItem>
					{/each}
				</Sidebar.Menu>
			</Sidebar.Group>
		</nav>
	</Sidebar.Content>
</Sidebar.Root>
