<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';

	type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger';

	type ButtonProps = HTMLButtonAttributes & {
		variant?: ButtonVariant;
		loading?: boolean;
	};

	let {
		children,
		variant = 'primary',
		loading = false,
		disabled = false,
		class: className = '',
		type = 'button',
		...rest
	}: ButtonProps = $props();
</script>

<button
	{...rest}
	{type}
	class={`button button--${variant}${className ? ` ${className}` : ''}`}
	disabled={disabled || loading}
	aria-busy={loading}
>
	{#if loading}
		<span class="button__spinner" aria-hidden="true"></span>
	{/if}

	{@render children?.()}
</button>

<style>
	.button {
		display: inline-flex;
		min-height: 2.75rem;
		align-items: center;
		justify-content: center;
		gap: var(--space-2);
		padding: var(--space-2) var(--space-4);
		border: 1px solid transparent;
		border-radius: var(--radius-control);
		font-family: var(--font-body);
		font-size: 0.875rem;
		font-weight: 700;
		line-height: 1.25rem;
		cursor: pointer;
		transition:
			background-color 150ms ease,
			border-color 150ms ease,
			color 150ms ease;
	}

	.button:focus-visible {
		outline: 2px solid var(--primary);
		outline-offset: 2px;
	}

	.button:disabled {
		cursor: not-allowed;
		opacity: 0.55;
	}

	.button--primary {
		background: var(--primary);
		color: var(--on-primary);
	}

	.button--primary:not(:disabled):hover {
    	background: var(--primary-hover);
    }

	.button--secondary {
		border-color: var(--outline);
		background: var(--surface-container-lowest);
		color: var(--primary);
	}

	.button--secondary:not(:disabled):hover {
    	background: var(--control-hover);
    }

	.button--tertiary {
		background: transparent;
		color: var(--primary);
	}

	.button--tertiary:not(:disabled):hover {
    	background: var(--control-hover);
    	color: var(--primary);
    }

	.button--danger {
		background: var(--error);
		color: var(--on-error);
	}

	.button--danger:not(:disabled):hover {
		background: var(--error-container);
		color: var(--on-error-container);
	}

	.button__spinner {
		width: 1rem;
		height: 1rem;
		border: 2px solid currentcolor;
		border-right-color: transparent;
		border-radius: 50%;
		animation: spin 700ms linear infinite;
	}

	@media (prefers-reduced-motion: reduce) {
		.button,
		.button__spinner {
			transition: none;
			animation: none;
		}
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
</style>