<script lang="ts">
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>

<h1 class="text-2xl">Bienvenido, {data.workspaceContext.user.name}</h1>
<p class="mt-2 text-muted-foreground">Este es tu espacio de capacitación.</p>
