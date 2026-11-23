# Trace

Frontend de Trace: una aplicación para organizar la capacitación de equipos,
seguir su avance y conservar registros para auditorías. Está construido con
Svelte 5, SvelteKit 3, TypeScript, Tailwind CSS 4 y componentes de
shadcn-svelte adaptados a los tokens visuales de Trace.

## Funcionalidades

La aplicación se organiza por espacios de trabajo y adapta la experiencia al
rol de cada usuario:

- **Administrador:** gestiona miembros y equipos, crea cursos, asigna
  instructores, publica cursos para los equipos, consulta métricas y crea
  auditorías.
- **Instructor:** prepara cursos, edita sus detalles, administra módulos y
  preguntas de evaluación, carga materiales y publica cursos completos.
- **Colaborador:** consulta sus cursos asignados, revisa plazos, completa
  módulos, rinde evaluaciones y consulta su progreso y certificados.
- **Auditor:** consulta las auditorías asignadas y su historial de
  cumplimiento sin acceder a datos individuales de aprendizaje.

Los flujos principales cubiertos por la aplicación son:

1. Registro, inicio y cierre de sesión.
2. Selección de un espacio de trabajo.
3. Creación y preparación de un curso.
4. Publicación y asignación del curso a un equipo con una fecha límite.
5. Seguimiento del progreso y de las evaluaciones.
6. Consulta de métricas por organización, equipo y colaborador.
7. Creación y consulta histórica de auditorías.
8. Descarga y consulta de certificados.

## Requisitos

- Node.js 22.
- npm.
- Git.
- Chromium para los tests de componentes y las suites de Playwright.

Las versiones exactas de las dependencias se encuentran en
[`package-lock.json`](./package-lock.json). La integración continua usa Node
22 y npm 11.12.1.

## Instalación y configuración

Instala las dependencias desde esta carpeta:

```bash
npm ci
```

Copia la configuración de ejemplo si necesitas cambiar el backend local:

```bash
cp .env.example .env
```

La variable de entorno disponible es:

| Variable  | Descripción                   | Ejemplo                 |
| --------- | ----------------------------- | ----------------------- |
| `API_URL` | URL base del backend de Trace | `http://localhost:8080` |

No guardes credenciales ni archivos `.env` en el repositorio. El frontend
reenvía al backend el token de sesión mediante `Authorization` y el espacio de
trabajo activo mediante `X-Workspace-Id`; esta integración está centralizada
en [`src/hooks.server.ts`](./src/hooks.server.ts).

## Desarrollo

Inicia el servidor de desarrollo:

```bash
npm run dev
```

La aplicación queda disponible normalmente en
<http://localhost:5173>. Las rutas autenticadas necesitan un backend
accesible mediante `API_URL`.

Para probar la aplicación compilada:

```bash
npm run build
npm run preview
```

## Comandos

| Comando                    | Propósito                                      |
| -------------------------- | ---------------------------------------------- |
| `npm run dev`              | Iniciar Vite en modo desarrollo                |
| `npm run check`            | Ejecutar `svelte-check` y comprobar tipos      |
| `npm run lint`             | Comprobar Prettier y ESLint                    |
| `npm run format`           | Formatear los archivos del proyecto            |
| `npm run build`            | Generar el build SSR de producción             |
| `npm run preview`          | Servir localmente el build generado            |
| `npm test`                 | Ejecutar los tests de Vitest                   |
| `npm run test:watch`       | Ejecutar Vitest en modo observación            |
| `npm run test:unit`        | Ejecutar únicamente tests unitarios            |
| `npm run test:component`   | Ejecutar únicamente tests de componentes       |
| `npm run test:coverage`    | Ejecutar tests y generar cobertura V8          |
| `npm run test:e2e`         | Ejecutar escenarios E2E con Playwright y MSW   |
| `npm run test:integration` | Generar y ejecutar features BDD de integración |
| `npm run storybook`        | Iniciar Storybook en el puerto 6006            |
| `npm run build-storybook`  | Generar el Storybook estático                  |

## Estructura del proyecto

```text
frontend/
├── e2e/                         # Escenarios E2E y API simulada con MSW
├── integration/
│   ├── features/                # Features BDD en español
│   ├── mocks/                   # Servidor API simulado
│   └── steps/                   # Definiciones de pasos Playwright BDD
├── src/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── admin/            # Flujos de administración
│   │   │   ├── auditor/         # Inicio del auditor
│   │   │   ├── collaborator/    # Vista del colaborador
│   │   │   ├── instructor/      # Vista del instructor
│   │   │   ├── layout/          # Shell y navegación del workspace
│   │   │   ├── metrics/         # Dashboards de métricas
│   │   │   └── ui/              # Componentes reutilizables
│   │   ├── config/navigation/   # Menús por rol
│   │   ├── mocks/               # Datos simulados para tests
│   │   ├── services/            # Acceso y transformación de datos
│   │   ├── server/              # Integraciones del lado servidor
│   │   ├── types/               # Tipos de dominio
│   │   └── utils/
│   ├── routes/
│   │   ├── login/               # Inicio de sesión
│   │   ├── register/            # Registro
│   │   ├── workspaces/          # Áreas autenticadas
│   │   ├── privacy/             # Política de privacidad
│   │   ├── terms/               # Términos
│   │   └── design-system/       # Galería de componentes
│   ├── app.css                  # Tokens, temas y Tailwind
│   ├── hooks.server.ts          # Sesión y proxy hacia la API
│   └── env.ts                   # Declaración de variables de entorno
├── .storybook/                  # Configuración de Storybook
├── components.json              # Configuración de componentes UI
├── playwright.config.ts         # Suite de integración BDD
├── playwright.e2e.config.ts     # Suite E2E crítica
├── vite.config.ts               # Vite, SvelteKit, Tailwind y Vitest
└── package.json
```

## Rutas principales

Las rutas autenticadas están bajo `/workspaces/[workspaceId]`. La navegación
se configura en
[`src/lib/config/navigation`](./src/lib/config/navigation) y se genera según
el rol y el espacio de trabajo:

| Ruta                                           | Uso                              |
| ---------------------------------------------- | -------------------------------- |
| `/`                                            | Landing pública de Trace         |
| `/login`                                       | Inicio de sesión                 |
| `/register`                                    | Registro de usuario              |
| `/workspaces`                                  | Lista de espacios del usuario    |
| `/workspaces/[workspaceId]`                    | Inicio del workspace             |
| `/workspaces/[workspaceId]/members`            | Miembros y equipos               |
| `/workspaces/[workspaceId]/courses`            | Catálogo y gestión de cursos     |
| `/workspaces/[workspaceId]/courses/[courseId]` | Detalle y ejecución de un curso  |
| `/workspaces/[workspaceId]/courses/assign`     | Asignación de cursos             |
| `/workspaces/[workspaceId]/progress`           | Progreso del colaborador         |
| `/workspaces/[workspaceId]/certificates`       | Certificados                     |
| `/workspaces/[workspaceId]/metrics`            | Métricas administrativas         |
| `/workspaces/[workspaceId]/audits`             | Auditorías                       |
| `/design-system`                               | Ejemplos de componentes y tokens |

## Componentes y estilos

Los componentes reutilizables se encuentran en
[`src/lib/components/ui`](./src/lib/components/ui). Incluyen, entre otros,
botones, tarjetas, inputs, labels, calendario, charts, diálogos, hojas
laterales, sidebar, tabs, tooltip, skeleton y separator. Los componentes de
dominio están agrupados por rol en `src/lib/components`.

El alias de importación principal es `#lib`, definido en `package.json`:

```ts
import Card from '#lib/components/ui/card/index.ts';
```

Los tokens de color, tipografía, radios, espaciado y temas están en
[`src/app.css`](./src/app.css). La interfaz usa:

- **Bricolage Grotesque** para títulos.
- **Lato** para el texto de la interfaz.
- Tema claro u oscuro según el sistema, con posibilidad de seleccionar
  `data-trace-theme="light"` o `data-trace-theme="dark"` en el elemento raíz.
- Tailwind CSS 4 mediante `@tailwindcss/vite`.

Al añadir o modificar componentes:

1. Reutiliza los tokens de `src/app.css` en lugar de repetir colores.
2. Conserva foco visible, estados de error y estados deshabilitados.
3. Comprueba los temas claro y oscuro.
4. Añade o actualiza las historias y tests de los estados relevantes.
5. Usa `resolve()` para construir enlaces internos de SvelteKit.

## Storybook y design system

Storybook permite explorar componentes de forma aislada:

```bash
npm run storybook
```

Abre <http://localhost:6006>. Las historias viven en
[`src/stories`](./src/stories).

La ruta `/design-system` muestra los componentes dentro de la aplicación y
permite comprobar su integración con el layout y los tokens globales. No es
un flujo de negocio ni envía el formulario de demostración al backend.

## Tests

### Vitest

Los tests unitarios están en archivos `src/**/*.test.ts` y se ejecutan en
Node. Los tests de componentes están en archivos
`src/**/*.svelte.test.ts` y usan Chromium mediante
`@vitest/browser-playwright`.

Para ejecutar los tests de componentes por primera vez, instala el navegador:

```bash
npx playwright install chromium
```

Para una instalación Linux/WSL que necesite dependencias del sistema:

```bash
npx playwright install-deps chromium
```

### E2E

La suite E2E se configura en
[`playwright.e2e.config.ts`](./playwright.e2e.config.ts). El comando:

```bash
npm run test:e2e
```

compila la aplicación, inicia el preview en el puerto 4173 y levanta la API
simulada de [`e2e/msw-api.mjs`](./e2e/msw-api.mjs) en el puerto 4174. Los
escenarios críticos de
[`e2e/critical-scenarios.spec.ts`](./e2e/critical-scenarios.spec.ts) cubren:

- asignación de un curso publicado a un equipo, conservando el progreso
  existente y agregando una fecha límite;
- recorrido de un colaborador por los módulos, recuperación de un intento
  fallido y aprobación de la evaluación final.

Estos tests no requieren un backend externo ni credenciales reales.

### Integración BDD

La suite de integración se configura en
[`playwright.config.ts`](./playwright.config.ts):

```bash
npm run test:integration
```

El comando genera los tests desde `integration/features/*.feature`, inicia
[`integration/mocks/api-server.mjs`](./integration/mocks/api-server.mjs) y
ejecuta los pasos de `integration/steps`. Los escenarios cubren autenticación,
workspaces, membresías, ciclo de vida y preparación de cursos, certificados,
auditorías y métricas.

## Validación local

Antes de abrir un pull request, ejecuta:

```bash
npm run check
npm run lint
npm test
npm run test:integration
npm run build
```

Si modificaste la aplicación completa o los escenarios críticos, ejecuta
también:

```bash
npm run test:e2e
```

`npm run test:coverage` genera los reportes en `coverage/`. El CI publica la
cobertura como artefacto y la utiliza para el análisis de SonarQube; no hay un
umbral mínimo configurado en el script de Vitest.

## CI/CD

El workflow [`ci.yml`](./.github/workflows/ci.yml) se ejecuta en pull
requests y como workflow reutilizable. Incluye:

- Semgrep para análisis estático y secretos.
- Trivy para vulnerabilidades de dependencias.
- Prettier y ESLint.
- `svelte-check`.
- Tests unitarios y de componentes con cobertura.
- Tests de integración BDD.
- Build de producción.
- SonarQube y Lighthouse.
- Tests E2E en ejecuciones que no son pull requests.

El workflow [`cd.yml`](./.github/workflows/cd.yml) reutiliza CI para los pushes
a `main`, releases publicados y ejecuciones manuales. Después despliega en
Render, espera el estado `live`, ejecuta un smoke test HTTP y crea un release
patch cuando el despliegue proviene de un push a `main`.

## Convenciones de desarrollo

- Mantén los cambios centrados en el dominio que estás modificando.
- Sigue el modo runes de Svelte 5 (`$props`, `$state`, `$derived`, etc.).
- Coloca la lógica de acceso a datos en `src/lib/services` o en handlers del
  servidor, no directamente en componentes presentacionales.
- Reutiliza los tipos de `src/lib/types` y los componentes existentes.
- No incluyas secretos, archivos `.env`, builds, cobertura ni reportes de
  Playwright en los commits.
- Revisa accesibilidad, navegación por teclado, mensajes de error y tamaños
  pequeños antes de cerrar un cambio.
