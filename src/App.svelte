<script lang="ts">
  import { onMount } from 'svelte';
  import { fetchHello, type HelloResponse } from './lib/api';

  type Result =
    | { status: 'loading' }
    | { status: 'ok'; data: HelloResponse }
    | { status: 'error'; message: string };

  let result = $state<Result>({ status: 'loading' });

  onMount(() => {
    // Vite inyecta VITE_API_URL al momento del build.
    const apiUrl = import.meta.env.VITE_API_URL;
    if (!apiUrl) {
      result = { status: 'error', message: 'Falta configurar VITE_API_URL.' };
      return;
    }
    fetchHello(apiUrl)
      .then((data) => (result = { status: 'ok', data }))
      .catch((error: Error) => (result = { status: 'error', message: error.message }));
  });
</script>

<main>
  <h1>Hola desde el frontend</h1>

  {#if result.status === 'loading'}
    <p>Consultando el backend…</p>
  {:else if result.status === 'ok'}
    <div class="result ok">
      <p class="message">{result.data.message}</p>
      <dl>
        <dt>Versión del backend</dt>
        <dd>{result.data.version}</dd>
        <dt>Respondió a las</dt>
        <dd>{new Date(result.data.timestamp).toLocaleString('es-CL')}</dd>
      </dl>
    </div>
  {:else}
    <div class="result error" role="alert">
      <p>No se pudo conectar con el backend: {result.message}</p>
    </div>
  {/if}
</main>
