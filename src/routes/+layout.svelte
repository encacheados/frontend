<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';
	import { onMount } from 'svelte';

	let { children }: LayoutProps = $props();

	onMount(() => {
		const storedTheme = localStorage.getItem('trace-theme');
		if (storedTheme === 'light' || storedTheme === 'dark') {
			document.documentElement.dataset.traceTheme = storedTheme;
		}
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Trace</title>
</svelte:head>

{@render children()}
