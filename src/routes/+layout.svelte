<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import latoRegular from '#lib/assets/fonts/lato-regular.woff2';
	import latoBold from '#lib/assets/fonts/lato-bold.woff2';
	import bricolageBold from '#lib/assets/fonts/bricolage-grotesque-bold.woff2';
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
	<link rel="preload" href={latoRegular} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="preload" href={latoBold} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="preload" href={bricolageBold} as="font" type="font/woff2" crossorigin="anonymous" />
	<title>Trace</title>
</svelte:head>

{@render children()}
