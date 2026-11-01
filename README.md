# Trace frontend

Frontend de Trace desarrollado con Svelte 5, SvelteKit 3 y TypeScript. La base visual utiliza tokens propios, Tailwind CSS 4 y componentes adaptados de shadcn-svelte. Storybook permite explorar sus variantes y documentar su uso.

## Requisitos e instalación

- Node.js 22.17 o superior, dentro de una versión compatible con las dependencias del proyecto.
- npm.
- Git.

La integración continua utiliza Node 22. Las versiones exactas de las dependencias se registran en `package-lock.json`.

Ejecutar los comandos desde la carpeta `frontend`.

Para instalar las dependencias de una copia existente del proyecto:

```powershell
npm ci
```

Para iniciar la aplicación:

```powershell
npm run dev
```

Abrir la dirección indicada por Vite, normalmente `http://localhost:5173`.

Las vistas que consumen la API requieren el backend y la configuración local acordada con el equipo. El README inicial utiliza `http://localhost:8080` como dirección de desarrollo del backend. No incorporar credenciales ni archivos de entorno locales a los commits.

## Comandos disponibles

| Comando                   | Propósito                                           |
| ------------------------- | --------------------------------------------------- |
| `npm run dev`             | Iniciar la aplicación en desarrollo                 |
| `npm run check`           | Sincronizar SvelteKit y revisar tipos y componentes |
| `npm test`                | Ejecutar las pruebas con Vitest                     |
| `npm run lint`            | Comprobar formato y reglas de ESLint                |
| `npm run format`          | Aplicar formato al proyecto                         |
| `npm run build`           | Compilar la aplicación                              |
| `npm run preview`         | Servir localmente la aplicación compilada           |
| `npm run storybook`       | Iniciar el catálogo de componentes                  |
| `npm run build-storybook` | Generar el catálogo estático en `storybook-static`  |

`npm run format` puede modificar muchos archivos. Para cambios pequeños, conviene aplicar Prettier únicamente a los archivos editados.

## Estructura

```text
frontend/
├── .storybook/
│   ├── main.ts
│   ├── preview.ts
│   ├── preview.css
│   └── vite.config.ts
├── src/
│   ├── app.css
│   ├── lib/
│   │   ├── assets/
│   │   │   └── fonts/
│   │   ├── components/
│   │   │   └── ui/
│   │   │       ├── Button.svelte
│   │   │       ├── card/
│   │   │       ├── input/
│   │   │       └── label/
│   │   └── utils/
│   │       └── index.ts
│   ├── routes/
│   │   └── design-system/
│   │       └── +page.svelte
│   └── stories/
│       ├── Button.stories.svelte
│       ├── Card.stories.svelte
│       └── Input.stories.svelte
├── components.json
└── vite.config.ts
```

Los componentes reutilizables viven en `src/lib/components/ui/`. Las historias se mantienen juntas en `src/stories/`.

## Alias de importación

El proyecto utiliza `#lib`, definido mediante `imports` en `package.json`.

Ejemplos:

```ts
import Button from '#lib/components/ui/Button.svelte';
import * as Card from '#lib/components/ui/card/index.js';
import { Input } from '#lib/components/ui/input/index.js';
import { Label } from '#lib/components/ui/label/index.js';
```

Adaptar los ejemplos externos que utilicen `$lib` al alias real del proyecto.

En `components.json`, el alias de utilidades es:

```json
"utils": "#lib/utils/index"
```

Se configura sin extensión porque el CLI utilizado agrega `.js` a las importaciones generadas. Las importaciones resultantes deben apuntar a `#lib/utils/index.js`, evitando duplicaciones como `index.js.js`.

## Estilos: Tailwind y tokens de Trace

Tailwind está integrado mediante `@tailwindcss/vite`. El archivo `src/app.css` importa Tailwind y las utilidades de animación de `tw-animate-css`.

Las responsabilidades se distribuyen así:

| Capa                      | Uso                                                         |
| ------------------------- | ----------------------------------------------------------- |
| Variables CSS             | Colores, fuentes, radios y espaciados de Trace              |
| `@theme inline`           | Conectar los tokens con las utilidades de Tailwind          |
| Utilidades de Tailwind    | Layout, espaciado, responsividad y estados                  |
| CSS global                | Fuentes locales y estilos generales                         |
| Estilos locales de Svelte | Reglas específicas de un componente cuando aportan claridad |

Ejemplo:

```svelte
<div class="grid gap-4 rounded-xl border border-border bg-card p-6 text-card-foreground">
	Contenido
</div>
```

Clases como `bg-card` y `border-border` utilizan los valores de Trace definidos en `app.css`.

Algunos mapeos importantes:

| Utilidad semántica     | Token de Trace             |
| ---------------------- | -------------------------- |
| `primary`              | `--primary`                |
| `primary-foreground`   | `--on-primary`             |
| `secondary`            | `--secondary-container`    |
| `secondary-foreground` | `--on-secondary-container` |
| `accent`               | `--control-hover`          |
| `destructive`          | `--error`                  |
| `ring`                 | `--primary`                |

Los nombres de shadcn no siempre representan la misma función que los tokens originales de Trace. Revisar el mapeo antes de cambiar un color compartido.

Para cambios visuales:

- Utilizar los tokens existentes cuando representen el propósito buscado.
- Mantener juntos los colores de fondo y texto que aseguren legibilidad.
- Revisar ambos temas.
- Evitar repetir colores hexadecimales dentro de los componentes.
- Conservar foco visible, estados deshabilitados y mensajes de error.
- Añadir una opción compartida cuando un ajuste se repita en varias vistas.

Tailwind incluye Preflight, que modifica estilos predeterminados del navegador. Los títulos declaran explícitamente su fuente y peso para conservar el diseño de Trace.

### Temas

Los colores claro y oscuro se definen con `light-dark()` y responden a `color-scheme`.

La aplicación sigue el tema del sistema. El atributo `data-trace-theme` en el elemento raíz permite seleccionar explícitamente `light` o `dark`; Storybook lo utiliza desde su selector de tema.

La variante `dark:` de Tailwind está configurada para respetar esa selección y la preferencia del sistema.

## Componentes disponibles

### Button

El botón propio de Trace se conserva en `src/lib/components/ui/Button.svelte`.

Ofrece:

- Variantes `primary`, `secondary`, `tertiary` y `danger`.
- Estados `disabled` y `loading`.
- Foco visible.
- Consideración de movimiento reducido.

```svelte
<Button>Guardar</Button>
<Button variant="secondary">Cancelar</Button>
<Button loading>Guardando</Button>
```

Sus estilos locales de Svelte pueden tener prioridad sobre algunas clases de Tailwind. Revisar el resultado antes de asumir que una clase externa reemplazará sus estilos.

### Card

La tarjeta se compone mediante `Card.Root`, `Card.Header`, `Card.Title`, `Card.Description`, `Card.Content`, `Card.Footer` y `Card.Action`.

| Propiedad                 | Valores             |
| ------------------------- | ------------------- |
| `Card.Root` → `variant`   | `default`, `subtle` |
| `Card.Root` → `size`      | `default`, `sm`     |
| `Card.Footer` → `variant` | `plain`, `subtle`   |

El pie utiliza `subtle` por defecto: fondo tenue y separador. `plain` conserva la superficie de la tarjeta sin separador.

```svelte
<Card.Root variant="subtle" size="sm">
	<Card.Header>
		<Card.Title>Resumen</Card.Title>
		<Card.Description>Información relacionada.</Card.Description>
	</Card.Header>

	<Card.Content>
		<p>Contenido de la tarjeta.</p>
	</Card.Content>

	<Card.Footer variant="plain">
		<Button>Continuar</Button>
	</Card.Footer>
</Card.Root>
```

Las tarjetas con formularios, imágenes o acciones se construyen combinando componentes. No necesitan una variante nueva por cada tipo de contenido.

`Card.Title` utiliza un `h3`: revisar la jerarquía de encabezados de la vista al componerla.

### Input y Label

Input utiliza una altura mínima de 44 px, texto de 16 px y colores semánticos para foco y error. Label utiliza Lato en negrita.

```svelte
<Label for="course-name">Nombre del curso</Label>
<Input id="course-name" name="courseName" placeholder="Ej.: Protección de datos" />
```

Cada etiqueta debe apuntar al `id` de su campo. Utilizar identificadores únicos si existen varios ejemplos en la misma página.

`aria-invalid` comunica y presenta un error; no implementa la validación por sí mismo. Asociar la ayuda y el mensaje correspondiente mediante `aria-describedby`.

## Layout compartido de workspace

Las áreas de administrador, instructor y colaborador pueden reutilizar la misma estructura visual y definir su propia navegación.

### Responsabilidades

| Archivo                                           | Responsabilidad                                                     |
| ------------------------------------------------- | ------------------------------------------------------------------- |
| `src/lib/components/layout/WorkspaceShell.svelte` | Componer la sidebar, la cabecera y el contenido de la página        |
| `src/lib/components/layout/AppSidebar.svelte`     | Mostrar los accesos y gestionar la navegación de escritorio y móvil |
| `src/lib/components/layout/navigation.ts`         | Definir el tipo compartido de los accesos                           |
| `src/lib/config/navigation/admin.ts`              | Configurar las opciones del administrador                           |
| `src/routes/(workspace)/admin/+layout.svelte`     | Aplicar el layout compartido al área de administrador               |

El grupo `(workspace)` organiza las rutas sin agregar un segmento a la URL. Por ejemplo, la página de administrador se encuentra en `/admin`.

### Usar el layout

El layout del área importa `WorkspaceShell` y le entrega:

- `items`: accesos disponibles para esa área.
- `workspaceName`: nombre del workspace que aparece en la cabecera.
- `children`: contenido de las páginas del área.

Ejemplo del layout de administrador:

```svelte
<script lang="ts">
	import type { LayoutProps } from './$types';
	import WorkspaceShell from '#lib/components/layout/WorkspaceShell.svelte';
	import { adminNavigation } from '#lib/config/navigation/admin.js';

	let { children }: LayoutProps = $props();
</script>

<WorkspaceShell items={adminNavigation} workspaceName="Workspace de demostración">
	{@render children()}
</WorkspaceShell>
```

Las páginas `+page.svelte` contienen únicamente su contenido. No deben volver a importar la sidebar ni envolver su contenido con otro `WorkspaceShell`.

`WorkspaceShell` ya incluye el elemento principal de la página mediante `Sidebar.Inset`; evitar agregar otro `<main>` dentro.

### Configurar los accesos

Cada acceso utiliza el tipo `NavigationItem`:

```ts
import type { LucideIcon } from '@lucide/svelte';
import type { Path } from '$app/types';

export type NavigationItem = {
	id: string;
	label: string;
	href?: Path;
	icon: LucideIcon;
};
```

- `id`: identificador único y estable dentro del menú.
- `label`: texto visible y nombre accesible.
- `href`: ruta interna disponible.
- `icon`: componente de icono de Lucide.

Ejemplo:

```ts
import HouseIcon from '@lucide/svelte/icons/house';
import BookOpenIcon from '@lucide/svelte/icons/book-open';
import type { NavigationItem } from '#lib/components/layout/navigation.js';

export const adminNavigation: NavigationItem[] = [
	{
		id: 'home',
		label: 'Inicio',
		href: 'admin',
		icon: HouseIcon
	},
	{
		id: 'courses',
		label: 'Cursos',
		icon: BookOpenIcon
	}
];
```

En la configuración actual de SvelteKit 3, `Path` utiliza rutas como `'admin'`, sin `/` inicial. `AppSidebar` aplica `resolve()` antes de construir el enlace.

Un acceso sin `href` se presenta deshabilitado y se identifica como “próximamente” para tecnologías de asistencia. Agregar su destino cuando exista la página correspondiente. Si una ruta nueva aún no aparece en los tipos generados, ejecutar `npm run check`.

La opción activa se determina por coincidencia exacta con la ruta actual. Las subpáginas no activan automáticamente el acceso de su sección.

### Reutilizarlo para otro rol

1. Crear una configuración de navegación propia en `src/lib/config/navigation/`.
2. Crear el `+layout.svelte` del área e importar `WorkspaceShell`.
3. Pasar su configuración y el nombre del workspace.
4. Crear las páginas del área sin duplicar la estructura compartida.

Los cambios comunes de cabecera, marca y comportamiento se realizan en los componentes de layout. Los accesos de cada área se modifican en su configuración.

### Comportamiento y alcance actual

En escritorio, la sidebar puede contraerse hasta mostrar solo iconos; los accesos habilitados muestran su nombre mediante tooltips. En móvil se presenta como un panel y se cierra al seleccionar un enlace.

La marca utiliza temporalmente la inicial “T”. El nombre del workspace del administrador es un dato de demostración.

La configuración del menú controla la presentación de los accesos. La autenticación, la selección de workspace y la autorización de sus rutas deberán integrarse con la relación entre usuario y workspace. Un usuario puede tener distintos roles en distintos workspaces.

La ruta `/admin` es la base actual de desarrollo. La estructura definitiva de rutas y la obtención del workspace activo deben acordarse con el equipo.

### Botones del layout

El botón propio de Trace permanece en `src/lib/components/ui/Button.svelte`.

La sidebar también incorpora `src/lib/components/ui/button/`, generado por shadcn y utilizado por sus controles. Ambos tienen propiedades diferentes y no son intercambiables directamente.

El botón generado acepta enlaces mediante `href`. Quien lo utiliza debe aplicar `resolve()` a los destinos internos y puede pasar directamente los destinos externos. La excepción de ESLint para `svelte/no-navigation-without-resolve` está limitada a ese componente; la regla sigue activa en el resto del proyecto.

## Agregar componentes de shadcn-svelte

La integración se preparó manualmente para conservar los tokens y la estructura de SvelteKit 3. No es necesario ejecutar nuevamente `init`.

shadcn incorpora código fuente al repositorio. Ese código se revisa y adapta como parte del proyecto.

### Ejemplo: agregar Textarea

Este es un tutorial para una incorporación futura; Textarea todavía no forma parte de la base actual.

1. Revisar el estado del trabajo:

```powershell
git status --short --branch
```

2. Agregar el componente:

```powershell
npx shadcn-svelte@1.7.0 add textarea
```

La versión 1.7.0 es la utilizada para los componentes iniciales. Mantener fijo el CLI no garantiza que el contenido del registro remoto permanezca idéntico: revisar siempre los archivos generados.

3. Inspeccionar los cambios:

```powershell
git diff
```

Revisar también los archivos nuevos desde el editor; `git diff` no muestra el contenido de archivos sin seguimiento.

Comprobar:

- Ubicación en `src/lib/components/ui/textarea/`.
- Importaciones con `#lib`.
- Dependencias agregadas.
- Tipos o utilidades requeridos.
- Cambios inesperados en configuración o CSS global.

No utilizar sobrescritura automática sobre componentes ya adaptados sin revisar previamente sus diferencias.

### Adaptar el componente a Trace

Abrir el componente generado y conservar su lógica de propiedades, eventos, bindings y accesibilidad.

Revisar sus clases para:

- Utilizar superficies como `bg-card`.
- Utilizar bordes y colores semánticos.
- Mantener radios y espaciado compatibles con los controles existentes.
- Conservar estilos de foco, deshabilitado y error.
- Comprobar el tema oscuro.

Por ejemplo, un campo puede utilizar utilidades como:

```text
rounded-lg border border-input bg-card px-4 py-2 text-base
```

Estas clases ilustran la base visual; no reemplazan todas las clases del componente. Preservar las reglas de comportamiento y estados que necesite.

Si se instalan dependencias mientras el servidor está activo y aparece un error transitorio, reiniciarlo. Si el error persiste, revisar el diagnóstico de la terminal.

Referencia: [Textarea de shadcn-svelte](https://www.shadcn-svelte.com/docs/components/textarea).

## Storybook

Storybook documenta los componentes fuera de las rutas de la aplicación.

Para iniciarlo:

```powershell
npm run storybook
```

Abrir la dirección indicada, normalmente `http://localhost:6006`. Puede funcionar junto al servidor de la aplicación en otra terminal.

### Configuración

- `main.ts`: búsqueda de historias, addons y framework.
- `preview.ts`: CSS global, controles y selector de tema.
- `preview.css`: fondo de los ejemplos de Docs.
- `vite.config.ts`: Svelte y Tailwind para el catálogo.

Storybook tiene una configuración Vite propia para renderizar componentes sin iniciar el servidor de SvelteKit. Esto evita las advertencias de hooks incompatibles que aparecían al reutilizar directamente la configuración de la aplicación.

La integración con rutas y módulos específicos de SvelteKit debe comprobarse cuando se necesite; mostrar un componente aislado no equivale a ejecutar toda la aplicación.

El selector **Tema de Trace** ofrece Claro, Oscuro y Sistema. Controla los componentes y sus fondos de ejemplo; la apariencia de la interfaz de Storybook se configura por separado.

### Crear una historia

Crear archivos con el nombre `Nombre.stories.svelte` dentro de `src/stories/`.

Después de incorporar y adaptar Textarea, un ejemplo sería:

```svelte
<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import { Label } from '#lib/components/ui/label/index.js';

	const { Story } = defineMeta({
		title: 'Trace/Textarea',
		component: Textarea,
		tags: ['autodocs'],
		argTypes: {
			disabled: { control: 'boolean' },
			placeholder: { control: 'text' }
		},
		args: {
			disabled: false,
			placeholder: 'Describe el contenido del curso'
		}
	});
</script>

<Story name="Normal">
	{#snippet template(args)}
		<div class="grid w-full max-w-md gap-2">
			<Label for="story-textarea-normal">Descripción</Label>
			<Textarea {...args} id="story-textarea-normal" />
		</div>
	{/snippet}
</Story>
```

- `title` organiza el componente en la barra lateral.
- `component` identifica el componente documentado.
- `args` define propiedades del ejemplo.
- `argTypes` configura Controls.
- `autodocs` habilita su documentación automática.
- El snippet compone el componente con otros elementos.

Para agregar estados, crear historias adicionales con valores diferentes. Si incluyen etiquetas, asignar un `id` distinto a cada campo.

Para un snippet compartido fuera de `<Story>`, declarar el tipo de sus argumentos:

```ts
import type { ComponentProps } from 'svelte';

type TextareaArgs = ComponentProps<typeof Textarea>;
```

```svelte
{#snippet template(args: TextareaArgs)}
	<Textarea {...args} />
{/snippet}
```

Consultar también las historias existentes de Button, Card e Input. Las de Input muestran Label, ayuda, deshabilitado y error.

## Página `/design-system`

Con la aplicación iniciada, abrir:

```text
http://localhost:5173/design-system
```

La página reúne ejemplos de:

- Variantes y estados del botón.
- Tamaños, fondos y pies de Card.
- Campos normales, deshabilitados y con error.
- Un formulario de demostración compuesto con los componentes existentes.

El formulario valida localmente un nombre y muestra mensajes; no envía datos al backend.

Storybook sirve para explorar componentes y sus propiedades de forma aislada. `/design-system` permite revisar cómo conviven dentro de la aplicación y su layout global.

Actualmente se conservan ambos. Al modificar un comportamiento compartido, mantener coherentes sus ejemplos.

## Validación de cambios

Ejecutar los comandos por separado y revisar cada resultado:

```powershell
npm run check
```

```powershell
npm test
```

```powershell
npm run lint
```

```powershell
npm run build
```

Si se modifica Storybook o sus historias:

```powershell
npm run build-storybook
```

Revisar visualmente ambos temas, navegación con teclado, foco, estados de error y deshabilitado, y anchos pequeños.

Las validaciones automáticas complementan la revisión visual; no sustituyen una revisión completa de accesibilidad.

### Diagnósticos conocidos

- Si VS Code no resuelve `$app/tsconfig`, comprobar que utilice TypeScript del proyecto mediante **TypeScript: Select TypeScript Version**. Esa ruta corresponde a SvelteKit 3. Si el diagnóstico persiste después de cambiar la versión, recargar la ventana del editor.
- `adapter-auto` puede indicar que no detectó una plataforma de producción. El adaptador de despliegue deberá definirse según el destino de la aplicación.
- El build de Storybook puede advertir sobre archivos grandes y tiempo de generación de documentación. Revisar el resultado final: estos avisos no implican por sí solos que la compilación haya fallado.

## Tests

Los tests de componentes y los E2E corren en Chromium. Hay que instalarlo una vez:

```bash
npx playwright install chromium
# Solo en Linux/WSL, si Chromium no logra iniciar:
sudo npx playwright install-deps chromium
```

### Comandos

| Comando                  | Qué ejecuta                                        |
| ------------------------ | -------------------------------------------------- |
| `npm test`               | Tests unitarios y de componentes, una vez (Vitest) |
| `npm run test:watch`     | Lo mismo, y vuelve a correr en cada guardado       |
| `npm run test:unit`      | Solo tests unitarios (sin navegador)               |
| `npm run test:component` | Solo tests de componentes                          |
| `npm run test:coverage`  | Igual que `npm test`, más el reporte de cobertura  |
| `npm run test:e2e`       | Tests E2E (Playwright); compila la app antes       |

### Dónde van los tests

| Tipo       | Archivo                   | Corre en                  |
| ---------- | ------------------------- | ------------------------- |
| Unitario   | `src/**/*.test.ts`        | Node                      |
| Componente | `src/**/*.svelte.test.ts` | Chromium (Vitest)         |
| E2E        | `e2e/*.spec.ts`           | Chromium, contra el build |

Los tests unitarios y de componentes van junto al archivo que prueban. Hay un ejemplo de cada tipo en `src/lib/utils/api.test.ts`, `src/lib/components/Button.svelte.test.ts` y `e2e/home.spec.ts`.

El CI corre los tests unitarios y de componentes en cada pull request, y los E2E solo antes de cada deploy. Falla si la cobertura de los tests unitarios y de componentes baja de 75 % (ver [CI y revisión de PRs](#ci-y-revisión-de-prs)).

## Flujo de trabajo

1. Trabajar en una rama de funcionalidad y revisar los cambios existentes.
2. Incorporar pocos componentes por vez.
3. Adaptarlos a los tokens y convenciones de Trace.
4. Agregar ejemplos e historias de los estados relevantes.
5. Ejecutar las validaciones y revisar el diff.
6. Crear commits y pull requests con alcance claro.

Conservar las APIs existentes cuando sea posible. Antes de reemplazar un componente compartido o cambiar sus propiedades, revisar qué vistas lo utilizan y coordinar la migración.

## CI y revisión de PRs

### Jobs del CI

El CI (`.github/workflows/ci.yml`) corre en cada pull request y antes de cada deploy.

| Job                 | Qué revisa                                                                                                                                                                   | Depende de |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| Semgrep             | Análisis estático de seguridad (código, secretos y workflows)                                                                                                                | —          |
| Trivy               | Vulnerabilidades en las dependencias de `package-lock.json`, incluidas las `devDependencies`. Falla con hallazgos HIGH o CRITICAL. Reporte: artifact `trivy-report`          | —          |
| Lint                | Formato (Prettier) y reglas de ESLint                                                                                                                                        | —          |
| Typecheck           | Tipos con `svelte-check`                                                                                                                                                     | —          |
| Tests               | Tests unitarios y de componentes, con reporte de cobertura                                                                                                                   | Typecheck  |
| Build               | Que la app compile                                                                                                                                                           | Tests      |
| E2E                 | Tests de Playwright contra el build (solo antes del deploy, no en PR)                                                                                                        | Build      |
| SonarQube           | Calidad de código y cobertura, con un SonarQube temporal dentro del runner (sin servidor externo). Falla si el Quality Gate no da OK. Reportes: artifact `sonarqube-reports` | Tests      |
| Comentario en el PR | Publica el resumen de todo lo anterior en el PR (ver más abajo)                                                                                                              | Todos      |

Los scripts de Trivy y SonarQube están en `.github/scripts/`. El resumen de cada uno aparece en la página del run.

Trivy incluye las `devDependencies` porque todas las dependencias del frontend están declaradas así: SvelteKit las empaqueta en el build.

SonarQube Community no analiza archivos `.svelte`, solo `.ts` y `.js`, así que su cobertura y sus issues corresponden a esos archivos. Los `.svelte` los cubren Semgrep (con la regla propia para `{@html}`) y la revisión con IA.

### Revisión con IA

`.github/workflows/ai-review.yml` revisa cada PR con Gemini y publica un comentario con el marcador `<!-- gemini-review -->`, que se actualiza en cada push. Las instrucciones están en `.github/ai-review/prompt.md`. Revisa el diff contra este README y las convenciones de Svelte 5:

- componentes que llaman `fetch` directo en vez de pasar por `+page.server.ts` o `src/lib/services`;
- secretos o `API_URL` usados fuera de archivos `.server.ts`, y tokens expuestos al cliente;
- XSS con `{@html}`;
- validación de entrada en form actions y `load`;
- runes de Svelte 5 en vez de stores legacy o `export let`;
- calidad de los tests.

Necesita el secret de repositorio `GEMINI_API_KEY` (key gratis de Google AI Studio). Sin el secret, el job termina en verde con un aviso. El modelo se cambia con la variable de repositorio `GEMINI_MODEL` (por defecto `flash`). Si el modelo no responde, se reintenta con `flash-lite`. La revisión es una sugerencia: una persona decide qué cambios aplicar.

### Bot de PR

En cada PR, el job _Comentario en el PR_ publica un comentario con:

- el estado de cada check;
- los hallazgos **nuevos** de Semgrep (los que introduce el PR), con link a la línea y el ID de la regla;
- las vulnerabilidades HIGH o CRITICAL de Trivy y el conteo por severidad;
- el Quality Gate de SonarQube, sus métricas y los issues principales, con link a la línea;
- la cobertura de los tests;
- el link al run completo.

Hay un solo comentario por PR: en cada push se edita el mismo. Aparece cuando terminan todos los jobs. En los PR, E2E aparece como omitido. Si el bot falla, el CI no falla.

### Semgrep en local

Requiere [Semgrep](https://semgrep.dev/docs/getting-started/) (`pipx install semgrep`). No necesita cuenta.

```bash
semgrep scan --metrics=off \
  --config p/default --config p/typescript --config p/javascript \
  --config p/secrets --config p/github-actions --config .semgrep/
```

- Semgrep no analiza archivos `.svelte`. Para cubrirlos, `.semgrep/svelte.yml` agrega una regla propia que marca `{@html …}`, que inserta HTML sin escapar (riesgo de XSS).
- `.semgrepignore` excluye los tests, `e2e/` y lo que ignora git.

### Falsos positivos

Si Semgrep marca algo que no es un problema, se silencia **solo esa regla**, en la línea anterior, con el ID completo y el motivo:

```ts
// `ruta` sale de una constante, no de input externo.
// nosemgrep: javascript.lang.security.audit.path-traversal.path-join-resolve-traversal.path-join-resolve-traversal
const archivo = path.join(base, ruta);
```

En un `.svelte`:

```svelte
<!-- El HTML viene de un archivo del repo, no del usuario. -->
<!-- nosemgrep: svelte-html-tag -->
{@html contenidoFijo}
```

No usar `// nosemgrep` sin ID: silencia todas las reglas de esa línea.
