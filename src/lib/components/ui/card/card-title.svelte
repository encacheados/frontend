<script lang="ts">
	import { cn, type WithElementRef } from '#lib/utils/index.js';
	import type { HTMLAttributes } from 'svelte/elements';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLHeadingElement>, HTMLHeadingElement> = $props();
</script>

<h3
	bind:this={ref}
	data-slot="card-title"
	class={cn(
		'font-heading text-base leading-snug font-bold group-data-[size=sm]/card:text-sm',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</h3>
