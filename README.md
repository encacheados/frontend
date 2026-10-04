# TRACE frontend

Frontend Svelte (Vite) del LMS. Por ahora es el walking skeleton: una página que consulta `GET /api/hello` del backend y muestra la respuesta. Se despliega en Render como sitio estático.

El backend vive en el repo `backend`.

## Correr local

Con el backend corriendo en `http://localhost:8080`:

```bash
cp .env.example .env.local
npm install
npm run dev
npm test
```

## Variables de entorno

| Variable | Para qué |
|---|---|
| `VITE_API_URL` | URL base del backend. Se inyecta al momento del build, así que cambiarla requiere volver a construir. |

## CI

GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml)) corre en cada pull request y, como parte del CD, en cada push a `main`, en este orden: verificación de tipos (`npm run check`), tests (`npm test`) y build (`npm run build`). Si un paso falla, los siguientes no se ejecutan.

## Despliegue en Render

1. En Render: New → Static Site, y conecten este repo.
2. Build Command: `npm ci && npm run build`
3. Publish Directory: `dist`
4. En Environment, agreguen `VITE_API_URL` con la URL del backend en Cloud Run.
5. En Settings → Build & Deploy, dejen **Auto-Deploy** en **No**: los deploys los dispara el CD.

Mientras el backend no esté desplegado, la página mostrará el error de conexión. Es esperable.

## CD

[.github/workflows/cd.yml](.github/workflows/cd.yml) se dispara en cada push a `main`. Primero corre el CI completo; si pasa, le pide a Render que despliegue exactamente ese commit, espera a que quede `live` y hace un smoke test contra la URL pública. Si todo sale bien, crea el release en GitHub de forma automática, subiendo el patch del último (`v0.1.0`, `v0.1.1`, ...).

También se puede correr a mano desde la pestaña Actions (re-despliega sin crear release) o publicando un release a mano, que despliega el commit de ese release (sirve para volver a una versión anterior o para saltar de versión, por ejemplo a `v0.2.0`).

Configuración en GitHub (Settings → Environments → `production`):

| Tipo | Nombre | Valor |
|---|---|---|
| Secret | `RENDER_API_KEY` | API key de Render (Account Settings → API Keys) |
| Variable | `RENDER_SERVICE_ID` | ID del static site en Render (`srv-...`, aparece en la URL del servicio) |
| Variable | `FRONTEND_URL` | URL pública del sitio, por ejemplo `https://trace-frontend.onrender.com` |
