<script lang="ts">
	import { cn, type WithElementRef } from '#lib/utils/index.ts';
	import type { HTMLAttributes } from 'svelte/elements';

	let {
		ref = $bindable(null),
		class: className,
		children,
		variant = 'subtle',
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> & {
		variant?: 'plain' | 'subtle';
	} = $props();
</script>

<div
	bind:this={ref}
	data-slot="card-footer"
	data-variant={variant}
	class={cn(
		'border-border rounded-b-xl data-[variant=subtle]:bg-muted data-[variant=subtle]:border-t p-(--card-spacing) flex flex-wrap items-center gap-3',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</div>
