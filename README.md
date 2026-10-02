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

GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml)) corre en cada pull request y en cada push a `main`, en este orden: verificación de tipos (`npm run check`), tests (`npm test`) y build (`npm run build`). Si un paso falla, los siguientes no se ejecutan.

## Despliegue en Render

1. En Render: New → Static Site, y conecten este repo.
2. Build Command: `npm ci && npm run build`
3. Publish Directory: `dist`
4. En Environment, agreguen `VITE_API_URL` con la URL del backend en Cloud Run.

Mientras el backend no esté desplegado, la página mostrará el error de conexión. Es esperable.
