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