<script lang="ts">
	import { cn, type WithElementRef } from '#lib/utils/index.js';
	import type { HTMLAttributes } from 'svelte/elements';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props();
</script>

<div
	bind:this={ref}
	data-slot="card-footer"
	class={cn(
		'bg-muted border-border rounded-b-xl border-t p-(--card-spacing) flex flex-wrap items-center gap-3',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</div>
