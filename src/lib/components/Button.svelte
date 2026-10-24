<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';

	let { children, type = 'button', ...rest }: HTMLButtonAttributes = $props();
</script>

<button {type} {...rest}>
	{@render children?.()}
</button>
