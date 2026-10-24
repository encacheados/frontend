<script lang="ts">
  import type { PageProps } from "./$types";
  import * as Card from "#lib/components/ui/card/index.ts";
  import Button from '#lib/components/ui/Button.svelte';

  let { data }: PageProps = $props();
</script>

<div class="m-10">
	<h1 class="text-3xl">Mis espacios de trabajo</h1>

	<div class="pt-5 flex">
		{#each data.workspaces as workspace}
			<a href="/workspaces/{workspace.id}">
				<Card.Root class="mr-4">
					<Card.Header>
						<Card.Title>{workspace.name}</Card.Title>
						<Card.Description>{workspace.published_at}</Card.Description>
					</Card.Header>
					<Card.Content>
						<p class="leading-relaxed">
							{workspace.description}
						</p>
						<Button variant="secondary" class="w-full" onclick={() => {}}>Ir</Button>
					</Card.Content>
				</Card.Root>
			</a>
		{/each}
	</div>
</div>