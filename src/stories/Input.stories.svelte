<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';

	const { Story } = defineMeta({
		title: 'Trace/Input',
		component: Input,
		tags: ['autodocs'],
		argTypes: {
			disabled: { control: 'boolean' },
			placeholder: { control: 'text' },
			'aria-invalid': { control: 'boolean' }
		},
		args: {
			disabled: false,
			placeholder: 'Ej.: Protección de datos',
			'aria-invalid': false
		}
	});
</script>

<Story name="Normal">
	{#snippet template(args)}
		<div class="grid w-full max-w-md gap-2">
			<Label for="story-input-normal">Nombre del curso</Label>
			<Input {...args} id="story-input-normal" aria-describedby="story-input-normal-help" />
			<p id="story-input-normal-help" class="text-muted-foreground text-sm">
				Utiliza un nombre breve y descriptivo.
			</p>
		</div>
	{/snippet}
</Story>

<Story name="Deshabilitado" args={{ disabled: true, value: 'CUR-001' }}>
	{#snippet template(args)}
		<div class="grid w-full max-w-md gap-2">
			<Label for="story-input-disabled" class={args.disabled ? 'opacity-50' : ''}>
				Código del curso
			</Label>
			<Input {...args} id="story-input-disabled" />
		</div>
	{/snippet}
</Story>

<Story name="Con error" args={{ 'aria-invalid': true, value: 'A' }}>
	{#snippet template(args)}
		<div class="grid w-full max-w-md gap-2">
			<Label for="story-input-invalid">Nombre del curso</Label>
			<Input
				{...args}
				id="story-input-invalid"
				aria-describedby={args['aria-invalid'] ? 'story-input-invalid-error' : undefined}
			/>
			{#if args['aria-invalid']}
				<p id="story-input-invalid-error" class="text-destructive text-sm">
					El nombre debe tener al menos 3 caracteres.
				</p>
			{/if}
		</div>
	{/snippet}
</Story>
