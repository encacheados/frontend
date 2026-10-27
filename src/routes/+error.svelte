<script lang="ts">
	import { page } from '$app/state';
	import Button from '#lib/components/ui/Button.svelte';
	import { resolve } from '$app/paths';
</script>

<div class="flex min-h-screen flex-col items-center justify-center p-4 text-center">
	{#if page.status === 404}
		<h1 class="text-2xl">La página que solicitaste no existe.</h1>
	{:else if page.status === 401}
		<h1 class="text-2xl">Acceso no autorizado.</h1>
		<a href={resolve('/login')}>
			<Button type="submit" class="h-8 w-full max-w-xs">Iniciar sesión</Button>
		</a>
	{:else}
		<h1 class="text-2xl">{page.status}: {page.error?.message}</h1>
	{/if}
</div>
