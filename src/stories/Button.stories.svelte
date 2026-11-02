<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { fn } from 'storybook/test';
	import Button from '#lib/components/ui/Button.svelte';

	const { Story } = defineMeta({
		title: 'Trace/Button',
		component: Button,
		tags: ['autodocs'],
		parameters: {
			layout: 'centered'
		},
		argTypes: {
			variant: {
				control: 'select',
				options: ['primary', 'secondary', 'tertiary', 'danger']
			},
			loading: { control: 'boolean' },
			disabled: { control: 'boolean' },
			children: { control: false }
		},
		args: {
			variant: 'primary',
			loading: false,
			disabled: false,
			onclick: fn()
		}
	});
</script>

<Story name="Primario">Crear curso</Story>

<Story name="Secundario" args={{ variant: 'secondary' }}>Cancelar</Story>

<Story name="Terciario" args={{ variant: 'tertiary' }}>Ver detalles</Story>

<Story name="Peligro" args={{ variant: 'danger' }}>Eliminar</Story>

<Story name="Deshabilitado" args={{ disabled: true }}>No disponible</Story>

<Story name="Cargando" args={{ loading: true }}>Guardando</Story>
