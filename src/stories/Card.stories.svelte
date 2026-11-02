<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import * as Card from '#lib/components/ui/card/index.js';
	import Button from '#lib/components/ui/Button.svelte';
	import type { ComponentProps } from 'svelte';

	type CardArgs = ComponentProps<typeof Card.Root>;

	const { Story } = defineMeta({
		title: 'Trace/Card',
		component: Card.Root,
		tags: ['autodocs'],
		argTypes: {
			variant: {
				control: 'select',
				options: ['default', 'subtle']
			},
			size: {
				control: 'select',
				options: ['default', 'sm']
			},
			children: { control: false }
		},
		args: {
			variant: 'default',
			size: 'default'
		}
	});
</script>

{#snippet template(args: CardArgs)}
	<Card.Root {...args} class="w-full max-w-lg">
		<Card.Header>
			<Card.Title>Tarjeta de Trace</Card.Title>
			<Card.Description>
				Contenido de ejemplo para comparar apariencia y espaciado.
			</Card.Description>
		</Card.Header>

		<Card.Content>
			<p>La tarjeta utiliza los tokens compartidos del proyecto.</p>
		</Card.Content>
	</Card.Root>
{/snippet}

<Story name="Estándar" {template} />

<Story name="Fondo tenue" args={{ variant: 'subtle' }} {template} />

<Story name="Compacta" args={{ size: 'sm' }} {template} />

<Story name="Compacta con fondo tenue" args={{ size: 'sm', variant: 'subtle' }} {template} />

<Story name="Con acción">
	{#snippet template(args)}
		<Card.Root {...args} class="w-full max-w-lg">
			<Card.Header>
				<Card.Title>Tarjeta con acción</Card.Title>
				<Card.Description>Ejemplo de pie con fondo tenue.</Card.Description>
			</Card.Header>

			<Card.Content>
				<p>El contenido y las acciones se componen por separado.</p>
			</Card.Content>

			<Card.Footer>
				<Button>Acción de ejemplo</Button>
			</Card.Footer>
		</Card.Root>
	{/snippet}
</Story>
