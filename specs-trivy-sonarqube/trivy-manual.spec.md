# Especificación: análisis manual de dependencias con Trivy

## Objetivo

Analizar las dependencias del repositorio, publicar un reporte descargable y hacer fallar la ejecución cuando existan vulnerabilidades HIGH o CRITICAL.

## Archivo y ejecución

- Workflow: `trivy-manual.yml`.
- Destino en cada repositorio: `.github/workflows/trivy-manual.yml`.
- Activación: manual mediante `workflow_dispatch`.
- Código analizado: commit de la rama seleccionada al ejecutar el workflow.
- Runner: `ubuntu-latest`.
- Permisos: `contents: read`.
- Tiempo máximo del job: 30 minutos.
- Secretos adicionales: ninguno.

## Stage 1: obtener código

Construir un step con `actions/checkout@v4` y `persist-credentials: false`.

Entrada: referencia Git seleccionada en la ejecución manual.

Salida: código, manifiestos y archivos de bloqueo disponibles en el workspace.

Criterios de aceptación:

- Se descarga el commit seleccionado.
- Las credenciales de checkout no quedan persistidas en la configuración Git.
- Un error de checkout detiene el análisis.

## Stage 2: analizar dependencias

Construir un step con `aquasecurity/trivy-action@v0.36.0` y estos parámetros:

| Parámetro | Valor |
|---|---|
| `scan-type` | `fs` |
| `scan-ref` | `.` |
| `scanners` | `vuln` |
| `format` | `json` |
| `output` | `trivy-report.json` |
| `severity` | `UNKNOWN,LOW,MEDIUM,HIGH,CRITICAL` |
| `ignore-unfixed` | `false` |
| `exit-code` | `0` |

Entrada: archivos del repositorio y bases de vulnerabilidades de Trivy.

Salida: `trivy-report.json`.

Criterios de aceptación:

- Se analizan las dependencias que Trivy puede detectar a partir de los archivos disponibles.
- Se incluyen hallazgos sin corrección disponible.
- Los hallazgos no detienen esta etapa; se evalúan después de publicar el reporte.
- Los errores operativos del scanner hacen fallar la etapa.

## Stage 3: publicar reporte

Construir un step con `actions/upload-artifact@v4`.

- Nombre del artifact: `trivy-report`.
- Archivo: `trivy-report.json`.
- Retención: 14 días.
- Si el archivo no existe: fallar con `if-no-files-found: error`.

Criterio de aceptación: el reporte queda disponible para descarga antes de evaluar las severidades.

## Stage 4: resumir y evaluar vulnerabilidades

Construir un step Bash que ejecute Python 3 para:

1. Leer `trivy-report.json`.
2. Recorrer `Results` y sus listas `Vulnerabilities`, tratando listas ausentes o nulas como vacías.
3. Contar los hallazgos por severidad.
4. Escribir una tabla en `GITHUB_STEP_SUMMARY`.
5. Finalizar con error si existe al menos un hallazgo HIGH o CRITICAL.

Criterios de aceptación:

- Sin hallazgos: ejecución correcta y contadores en cero.
- Solo hallazgos UNKNOWN, LOW o MEDIUM: ejecución correcta.
- Al menos un hallazgo HIGH o CRITICAL: ejecución fallida, con reporte ya publicado.
- JSON inválido: ejecución fallida; no interpretar el error como ausencia de vulnerabilidades.

Los contadores representan ocurrencias reportadas por Trivy; una misma vulnerabilidad puede aparecer en distintas dependencias o archivos.

## Alcance y adaptación

Mantener los manifiestos y archivos de bloqueo compatibles en el repositorio. Algunos ecosistemas requieren preparar dependencias o artefactos antes del análisis.

Se respetan las configuraciones e ignorados de Trivy presentes en el repositorio, como `.trivyignore`. Los conteos reflejan los hallazgos no ignorados. Un reporte sin hallazgos no demuestra que se hayan detectado todas las dependencias.

El workflow analiza dependencias detectables en el filesystem del repositorio. El análisis de imágenes Docker, secretos e infraestructura requiere configuración adicional.

## Verificación en el repositorio destino

1. Copiar el workflow a `.github/workflows/` en la rama predeterminada.
2. Ejecutarlo desde Actions mediante Run workflow.
3. Confirmar que el artifact JSON se puede descargar.
4. Comprobar que el resumen coincide con el contenido del JSON.
5. Confirmar que HIGH o CRITICAL producen un estado fallido conservando el artifact.

Estas verificaciones requieren ejecutar el workflow en GitHub; este documento no certifica su ejecución.

## Referencias oficiales

- [Acción oficial de Trivy y parámetros del análisis filesystem](https://github.com/aquasecurity/trivy-action).
- [Formatos de reporte de Trivy](https://www.trivy.dev/docs/latest/guide/configuration/reporting/).
