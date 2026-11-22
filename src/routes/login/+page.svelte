<script lang="ts">
	import { fly } from 'svelte/transition';
	import type { PageProps } from './$types';
	import * as Card from '#lib/components/ui/card/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import loginBg from '#lib/assets/login-img.jpg?enhanced';
	import { resolve } from '$app/paths';

	let { form }: PageProps = $props();
</script>

<main
	class="grid min-h-screen grid-cols-1 bg-background lg:grid-cols-[minmax(25rem,0.92fr)_minmax(0,1.08fr)]"
>
	<section
		class="flex min-h-screen flex-col justify-between p-8 max-lg:px-5 lg:p-[clamp(2rem,5vw,4.5rem)]"
		aria-labelledby="login-title"
	>
		<div class="mx-auto my-auto w-full max-w-108 max-lg:max-w-120">
			<a
				class="inline-flex items-center gap-2.5 font-bold text-xl text-foreground no-underline"
				href={resolve('/')}
				aria-label="Trace, inicio"
			>
				<span
					class="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground text-[1.15rem]"
					aria-hidden="true">T</span
				>
				<span>Trace</span>
			</a>

			<div class="mt-[clamp(3rem,8vh,5.5rem)] mb-7">
				<h1 class="m-0 text-[clamp(2rem,4vw,2.65rem)] font-bold tracking-tight text-foreground">
					Inicia sesión
				</h1>
				<p class="text-muted-foreground leading-relaxed">
					Ingresa tus datos para continuar a tus espacios de trabajo.
				</p>
			</div>

			<Card.Root class="border-border/60">
				<Card.Content class="pl-6 pr-6">
					<form method="POST">
						{#if form?.invalidCredentials}
							<div
								class="mb-5 flex items-start gap-3 rounded-lg border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive"
								role="alert"
								transition:fly={{ y: -8, duration: 220 }}
							>
								<span
									class="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-destructive/10 text-xs font-bold"
									aria-hidden="true">!</span
								>
								<span
									>El correo electrónico o la contraseña son incorrectos. Inténtalo de nuevo.</span
								>
							</div>
						{/if}

						<div class="grid gap-1 mt-2 mb-2">
							<Label for="email">Correo electrónico</Label>
							<Input
								id="email"
								name="email"
								type="email"
								placeholder="nombre@empresa.com"
								autocomplete="email"
								required
								value={form?.email ?? ''}
								aria-invalid={form?.invalidCredentials ? 'true' : undefined}
							/>
						</div>

						<div class="grid gap-1 mt-2 mb-2">
							<Label for="password">Contraseña</Label>
							<Input
								id="password"
								name="password"
								type="password"
								placeholder="Ingresa tu contraseña"
								autocomplete="current-password"
								required
								aria-invalid={form?.invalidCredentials ? 'true' : undefined}
							/>
							<a
								class="text-xs font-bold text-primary no-underline hover:underline hover:underline-offset-4"
								href="#TODO"
							>
								¿Olvidaste tu contraseña?
							</a>
						</div>

						<Button type="submit" class="mt-1 h-11 w-full">Iniciar sesión</Button>
					</form>
				</Card.Content>
			</Card.Root>

			<div class="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm">
				<span class="text-muted-foreground">¿No tienes cuenta?</span>
				<a
					href={resolve('/register')}
					class="font-semibold text-primary no-underline underline-offset-4 hover:underline focus-visible:underline"
				>
					Crea una cuenta
				</a>
			</div>

			<p class="mt-8 text-center text-xs text-muted-foreground leading-relaxed">
				Al continuar, aceptas nuestros
				<a href="#TODO" class="text-muted-foreground underline-offset-4 hover:underline"
					>Términos de servicio</a
				>
				y
				<a href="#TODO" class="text-muted-foreground underline-offset-4 hover:underline"
					>Política de privacidad</a
				>.
			</p>
		</div>
	</section>

	<aside
		class="relative hidden min-h-screen flex-col justify-end overflow-hidden p-[clamp(2rem,5vw,4.5rem)] lg:flex"
		aria-label="Conoce Trace"
	>
		<enhanced:img
			src={loginBg}
			alt="Imagen inicio de sesión"
			fetchpriority="high"
			class="absolute inset-0 h-full w-full object-cover"
		/>

		<div
			class="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-[#0a1d24]/80"
		></div>

		<div class="relative z-10 max-w-140 text-text">
			<h4 class="text-white mt-3 text-[clamp(2rem,4vw,3.5rem)] leading-none tracking-tight">
				Aprendizaje y colaboración, unificados
			</h4>
		</div>
	</aside>
</main>
