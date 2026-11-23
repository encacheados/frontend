<script lang="ts">
	import * as Sidebar from '#lib/components/ui/sidebar/index.ts';
	import type { NavigationItem } from './navigation.ts';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { Sun, Moon, LogOut, ArrowLeft } from '@lucide/svelte';
	import { onMount } from 'svelte';
	import traceLogo from '#lib/assets/favicon.svg';

	let { items }: { items: NavigationItem[] } = $props();
	// SvelteKit's generic resolve overload cannot accept a union of every navigation path.
	const resolveNavigationPath = resolve as (path: NonNullable<NavigationItem['href']>) => string;

	const sidebar = Sidebar.useSidebar();

	function closeMobileNavigation() {
		if (sidebar.isMobile) {
			sidebar.setOpenMobile(false);
		}
	}

	let theme = $state<'light' | 'dark'>('light');

	onMount(() => {
		const storedTheme = localStorage.getItem('trace-theme');
		theme =
			storedTheme === 'dark' || storedTheme === 'light'
				? storedTheme
				: window.matchMedia('(prefers-color-scheme: dark)').matches
					? 'dark'
					: 'light';
		if (storedTheme === 'dark' || storedTheme === 'light') {
			document.documentElement.dataset.traceTheme = storedTheme;
		}
	});

	function toggleTheme() {
		theme = theme === 'dark' ? 'light' : 'dark';
		document.documentElement.dataset.traceTheme = theme;
		localStorage.setItem('trace-theme', theme);
	}
</script>

<Sidebar.Root collapsible="icon">
	<Sidebar.Header>
		<div class="flex items-center gap-3">
			<img src={traceLogo} alt="" class="size-8 shrink-0" />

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
								{@const resolvedHref = resolveNavigationPath(item.href)}
								{@const isActive =
									page.url.pathname === new URL(resolvedHref, page.url.href).pathname}
								<Sidebar.MenuButton
									{isActive}
									tooltipContent={item.label}
									onclick={closeMobileNavigation}
								>
									{#snippet child({ props })}
										<!-- eslint-disable svelte/no-navigation-without-resolve -->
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
										<!-- eslint-enable svelte/no-navigation-without-resolve -->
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
	<Sidebar.Footer>
		<Sidebar.Menu>
			<Sidebar.MenuItem>
				<Sidebar.MenuButton
					tooltipContent="Cambiar espacio de trabajo"
					onclick={closeMobileNavigation}
				>
					{#snippet child({ props })}
						<a {...props} href={resolve('/workspaces')} aria-label="Cambiar espacio de trabajo">
							<ArrowLeft aria-hidden="true" />
							<span class="group-data-[collapsible=icon]:hidden">Cambiar espacio de trabajo</span>
						</a>
					{/snippet}
				</Sidebar.MenuButton>
			</Sidebar.MenuItem>
			<Sidebar.MenuItem>
				<Sidebar.MenuButton
					tooltipContent={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
					aria-label={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
					onclick={toggleTheme}
				>
					{#if theme === 'dark'}<Sun aria-hidden="true" />{:else}<Moon aria-hidden="true" />{/if}
					<span class="group-data-[collapsible=icon]:hidden">
						{theme === 'dark' ? 'Tema claro' : 'Tema oscuro'}
					</span>
				</Sidebar.MenuButton>
			</Sidebar.MenuItem>
			<Sidebar.MenuItem>
				<Sidebar.MenuButton
					tooltipContent="Cerrar sesión"
					aria-label="Cerrar sesión"
					onclick={closeMobileNavigation}
				>
					{#snippet child({ props })}
						<form method="POST" action={resolve('/logout')} class="w-full">
							<button {...props} type="submit" aria-label="Cerrar sesión">
								<LogOut aria-hidden="true" />
								<span class="group-data-[collapsible=icon]:hidden">Cerrar sesión</span>
							</button>
						</form>
					{/snippet}
				</Sidebar.MenuButton>
			</Sidebar.MenuItem>
		</Sidebar.Menu>
	</Sidebar.Footer>
</Sidebar.Root>
