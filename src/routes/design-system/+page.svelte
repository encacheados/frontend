<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';

	let clickCount = $state(0);
	let cardClickCount = $state(0);
	let demoCourseName = $state('');
	let demoFormMessage = $state('');
	let demoCourseError = $state('');

	function submitDemoCourse(event: SubmitEvent) {
		event.preventDefault();

		demoCourseError = '';
		demoFormMessage = '';

		const name = demoCourseName.trim();

		if (name.length < 3) {
			demoCourseError = 'Escribe al menos 3 caracteres.';
			return;
		}

		demoFormMessage = `Formulario probado con el curso «${name}». No se enviaron datos.`;
	}
</script>

<svelte:head>
	<title>Sistema de diseño | Trace</title>
	<meta
		name="description"
		content="Catálogo interno de los componentes y estilos visuales de Trace."
	/>
</svelte:head>

<main class="design-system">
	<header class="page-header">
		<p class="eyebrow">Sistema de diseño</p>
		<h1>Componentes de Trace</h1>
		<p class="description">
			Catálogo interno para revisar los componentes, sus variantes y sus estados.
		</p>
	</header>

	<section class="component-section">
		<div class="section-header">
			<div>
				<h2>Botón</h2>
				<p>
					Se utiliza para acciones y navegación. Cada vista debería tener una sola acción primaria.
				</p>
			</div>
		</div>

		<div class="showcase">
			<div class="example">
				<span class="example__label">Primario</span>
				<Button onclick={() => clickCount++}>Crear curso</Button>
			</div>

			<div class="example">
				<span class="example__label">Secundario</span>
				<Button variant="secondary">Cancelar</Button>
			</div>

			<div class="example">
				<span class="example__label">Terciario</span>
				<Button variant="tertiary">Ver detalles</Button>
			</div>

			<div class="example">
				<span class="example__label">Peligro</span>
				<Button variant="danger">Eliminar</Button>
			</div>

			<div class="example">
				<span class="example__label">Deshabilitado</span>
				<Button disabled>No disponible</Button>
			</div>

			<div class="example">
				<span class="example__label">Cargando</span>
				<Button loading>Guardando</Button>
			</div>
		</div>

		<p class="interaction-result" aria-live="polite">
			El botón primario se ha presionado {clickCount}
			{clickCount === 1 ? ' vez' : ' veces'}.
		</p>
	</section>

	<section class="component-section mt-8" aria-labelledby="card-section-title">
		<div class="section-header">
			<h2 id="card-section-title">Tarjeta</h2>
			<p>Agrupa contenido relacionado. Ejemplos de tamaño estándar y compacto.</p>
		</div>

		<div class="grid min-w-0 grid-cols-1 items-start gap-4 md:grid-cols-2">
			<Card.Root>
				<Card.Header>
					<Card.Title>Tarjeta estándar</Card.Title>
					<Card.Description>Título y descripción para dar contexto al contenido.</Card.Description>
				</Card.Header>
				<Card.Content>
					<p class="leading-relaxed">
						Este contenido de ejemplo utiliza las fuentes, colores y espaciados de Trace. La tarjeta
						se adapta al ancho disponible.
					</p>
				</Card.Content>
				<Card.Footer>
					<Button onclick={() => cardClickCount++}>Probar acción</Button>
					<span class="text-muted-foreground text-sm" aria-live="polite">
						{cardClickCount}
						{cardClickCount === 1 ? 'interacción' : 'interacciones'}
					</span>
				</Card.Footer>
			</Card.Root>

			<Card.Root>
				<Card.Header>
					<Card.Title>Tarjeta estándar</Card.Title>
					<Card.Description
						>Título y descripción para dar contexto al contenido (Variante de Footer)</Card.Description
					>
				</Card.Header>
				<Card.Content>
					<p class="leading-relaxed">
						Este contenido de ejemplo utiliza las fuentes, colores y espaciados de Trace. La tarjeta
						se adapta al ancho disponible.
					</p>
				</Card.Content>
				<Card.Footer variant="plain">
					<Button onclick={() => cardClickCount++}>Probar acción</Button>
					<span class="text-muted-foreground text-sm" aria-live="polite">
						{cardClickCount}
						{cardClickCount === 1 ? 'interacción' : 'interacciones'}
					</span>
				</Card.Footer>
			</Card.Root>

			<Card.Root size="sm" variant="subtle">
				<Card.Header>
					<Card.Title>Tarjeta compacta con fondo tenue</Card.Title>
					<Card.Description>Menos espacio para contenido breve.</Card.Description>
				</Card.Header>
				<Card.Content>
					<p class="leading-relaxed">
						El tamaño compacto conserva los mismos colores y radios, con menor espaciado interior.
						El pie es opcional.
					</p>
				</Card.Content>
			</Card.Root>

			<Card.Root size="sm" variant="default">
				<Card.Header>
					<Card.Title>Tarjeta compacta con fondo default</Card.Title>
					<Card.Description>Menos espacio para contenido breve.</Card.Description>
				</Card.Header>
				<Card.Content>
					<p class="leading-relaxed">
						El tamaño compacto conserva los mismos colores y radios, con menor espaciado interior.
						El pie es opcional.
					</p>
				</Card.Content>
			</Card.Root>
		</div>
	</section>
	<section class="component-section mt-8" aria-labelledby="inputs-title">
		<div class="section-header">
			<h2 id="inputs-title">Campos de entrada</h2>
			<p>Etiqueta y campo de texto con los estilos de Trace.</p>
		</div>

		<div class="grid max-w-md gap-2">
			<Label for="demo-course-name">Nombre del curso</Label>
			<Input
				id="demo-course-name"
				name="courseName"
				placeholder="Ej.: Protección de datos"
				aria-describedby="demo-course-help"
			/>
			<p id="demo-course-help" class="text-muted-foreground text-sm">
				Utiliza un nombre breve y descriptivo.
			</p>
		</div>
		<div class="mt-6 grid max-w-md gap-2">
			<Label for="demo-disabled" class="opacity-50">Código del curso</Label>
			<Input id="demo-disabled" value="CUR-001" disabled aria-describedby="demo-disabled-help" />
			<p id="demo-disabled-help" class="text-muted-foreground text-sm">
				Este campo no está disponible para edición.
			</p>
		</div>
		<div class="mt-6 grid max-w-md gap-2">
			<Label for="demo-invalid">Nombre del curso con error</Label>
			<Input
				id="demo-invalid"
				value="A"
				aria-invalid={demoCourseError ? 'true' : undefined}
				aria-describedby={demoCourseError
					? 'demo-form-course-help demo-form-course-error'
					: 'demo-form-course-help'}
				oninput={() => {
					demoCourseError = '';
					demoFormMessage = '';
				}}
			/>
			<p id="demo-invalid-error" class="text-destructive text-sm">
				El nombre debe tener al menos 3 caracteres.
			</p>
		</div>
	</section>
	<section class="component-section mt-8" aria-labelledby="form-demo-title">
		<div class="section-header">
			<h2 id="form-demo-title">Tarjeta con formulario</h2>
			<p>Ejemplo local de composición, sin envío de datos.</p>
		</div>

		<Card.Root class="max-w-lg">
			<Card.Header>
				<Card.Title>Datos del curso</Card.Title>
				<Card.Description>Prueba el campo y la acción del formulario.</Card.Description>
			</Card.Header>

			<Card.Content>
				<form id="demo-course-form" class="grid gap-4" onsubmit={submitDemoCourse}>
					<div class="grid gap-2">
						<Label for="demo-form-course-name">Nombre del curso</Label>
						<Input
							id="demo-form-course-name"
							name="courseName"
							bind:value={demoCourseName}
							placeholder="Ej.: Protección de datos"
							required
							aria-invalid={demoCourseError ? 'true' : undefined}
							aria-describedby={demoCourseError
								? 'demo-form-course-help demo-form-course-error'
								: 'demo-form-course-help'}
							oninput={() => {
								demoCourseError = '';
								demoFormMessage = '';
							}}
						/>
						<p id="demo-form-course-help" class="text-muted-foreground text-sm">
							Escribe al menos 3 caracteres, sin contar espacios al inicio y al final.
						</p>
						{#if demoCourseError}
							<p id="demo-form-course-error" class="text-destructive text-sm" role="alert">
								{demoCourseError}
							</p>
						{/if}
					</div>

					<p class="text-muted-foreground text-sm" role="status">
						{demoFormMessage}
					</p>
				</form>
			</Card.Content>

			<Card.Footer variant="plain">
				<Button type="submit" form="demo-course-form">Probar formulario</Button>
			</Card.Footer>
		</Card.Root>
	</section>
</main>

<style>
	.design-system {
		width: min(100% - (2 * var(--space-6)), 72rem);
		margin-inline: auto;
		padding-block: var(--space-12);
	}

	.page-header {
		margin-bottom: var(--space-8);
	}

	.eyebrow {
		margin: 0 0 var(--space-2);
		color: var(--primary);
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	h1,
	h2,
	p {
		margin-top: 0;
	}

	h1 {
		margin-bottom: var(--space-2);
		font-size: 2rem;
		line-height: 2.5rem;
	}

	h2 {
		margin-bottom: var(--space-2);
		font-size: 1.25rem;
		line-height: 1.75rem;
	}

	.description,
	.section-header p,
	.interaction-result {
		color: var(--on-surface-variant);
		line-height: 1.5;
	}

	.component-section {
		padding: var(--space-6);
		border: 1px solid var(--outline-variant);
		border-radius: var(--radius-card);
		background: var(--surface-container-lowest);
	}

	.section-header {
		margin-bottom: var(--space-6);
	}

	.section-header p {
		margin-bottom: 0;
	}

	.showcase {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
		gap: var(--space-4);
	}

	.example {
		display: flex;
		min-height: 8rem;
		flex-direction: column;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--space-4);
		padding: var(--space-4);
		border: 1px solid var(--outline-variant);
		border-radius: var(--radius-control);
		background: var(--surface-container-low);
	}

	.example__label {
		color: var(--on-surface-variant);
		font-size: 0.75rem;
		font-weight: 700;
	}

	.interaction-result {
		margin: var(--space-6) 0 0;
		font-size: 0.875rem;
	}
</style>
