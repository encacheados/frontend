# Especificación: SonarQube temporal dentro de GitHub Actions

## Objetivo y contrato

Levantar SonarQube Community Build en Docker dentro del runner, analizar el código, exportar issues y métricas, evaluar el Quality Gate y eliminar la instancia después de publicar sus reportes.

El workflow es autocontenido: no utiliza un servidor externo, secrets ni variables configuradas en el repositorio. Cada ejecución crea una base de datos y un proyecto nuevos. No conserva histórico, clasificaciones manuales, perfiles personalizados ni comparaciones entre ejecuciones. El Quality Gate se evalúa con la configuración predeterminada de una instalación nueva; no equivale a exigir ausencia de todos los issues. Las condiciones de código nuevo pueden carecer de una línea base histórica.

## Archivo y ejecución

| Propiedad | Implementación |
|---|---|
| Archivo | `sonarqube-manual.yml` |
| Destino | `.github/workflows/sonarqube-manual.yml` |
| Evento | `workflow_dispatch` |
| Rama | Predeterminada; otra selección omite el job |
| Runner | `ubuntu-latest` |
| Permisos | `contents: read` |
| Tiempo máximo del job | 120 minutos |
| Imagen | `sonarqube:26.10.0.133078-community` |
| URL interna | `http://127.0.0.1:9000` |
| Proyecto | `ci-project` |
| Base de datos | H2 integrada, exclusivamente para esta instancia temporal |
| Reportes | `$RUNNER_TEMP/sonar-reports/`, fuera de las fuentes analizadas |

Cada job tiene su propia instancia aislada en su runner. No necesita serializar ejecuciones. Los tiempos de espera de arranque y procesamiento son presupuestos de sondeo; una solicitud en curso y la pausa entre consultas pueden exceder ligeramente el plazo. El límite del job es global e incluye descargas, scanner, reportes y limpieza.

## Stage 1: obtener código

Step `Descargar repositorio`: `actions/checkout@v4`, con `fetch-depth: 0` y `persist-credentials: false`.

Entrada: commit de la rama predeterminada seleccionado para la ejecución manual.

Salida: código e historial completo disponibles en el workspace.

Aceptación: el commit correcto se descarga, las credenciales no quedan persistidas y un fallo de checkout impide ejecutar el análisis.

## Stage 2: iniciar SonarQube local

Step `Iniciar SonarQube local`:

1. Configurar `vm.max_map_count=524288` y `fs.file-max=131072` mediante `sudo sysctl`.
2. Ejecutar la imagen fijada en `SONAR_IMAGE` con `docker run --detach`.
3. Nombrar el contenedor `sonarqube-ci`.
4. Publicar únicamente `127.0.0.1:9000:9000`.
5. Configurar `nofile=131072:131072` y `nproc=8192:8192`.

No configurar JDBC: se usa H2, válida para esta instancia temporal de evaluación. No desactivar las comprobaciones de Elasticsearch. Los volúmenes anónimos de la imagen se eliminan en la limpieza.

Aceptación: Docker crea el contenedor. La disponibilidad del servidor se verifica en la siguiente etapa. Si faltan recursos o falla el arranque, el job falla y se intenta recopilar diagnóstico.

## Stage 3: esperar servidor y crear credenciales

Step `Esperar servidor y crear proyecto y token temporales`, implementado en Python 3:

1. Consultar `GET /api/system/status` cada 5 segundos hasta recibir `UP`, con presupuesto de 900 segundos y timeout HTTP de 30 segundos.
2. Reintentar errores de conectividad durante el arranque. Un error de formato o de inicialización posterior hace fallar la etapa.
3. Generar una contraseña aleatoria con prefijo `Ci1!` y 24 bytes aleatorios codificados en hexadecimal.
4. Enmascararla con `::add-mask::` antes de utilizarla.
5. Cambiar la contraseña inicial `admin` mediante `POST /api/users/change_password`, autenticándose como `admin:admin` y enviando `login`, `previousPassword` y `password`.
6. Crear un proyecto privado mediante `POST /api/projects/create`, con clave `ci-project` y nombre `GITHUB_REPOSITORY`.
7. Generar un token de usuario mediante `POST /api/user_tokens/generate`, con nombre `ci-ephemeral` y tipo `USER_TOKEN`.
8. Enmascarar el token y escribir `SONAR_TOKEN` en `GITHUB_ENV` para los siguientes steps.

Aceptación: proyecto creado y token disponible para analizar y consultar resultados. No publicar contraseñas ni tokens en reportes. Las credenciales solo pertenecen a la instancia temporal y se destruyen con ella.

## Punto de adaptación: preparación del proyecto

El YAML contiene un comentario para insertar instalación de herramientas, resolución de dependencias, compilación y pruebas según el repositorio. Este punto no es un step ejecutable de la plantilla.

La cobertura requiere generar un reporte mediante pruebas y configurar su importación. Java con Maven/Gradle y .NET requieren adaptar el scanner al sistema de construcción; si cambia la ubicación del archivo de tarea, adaptar también su lectura. Ajustar fuentes y exclusiones al proyecto. Los lenguajes y reglas disponibles corresponden a Community Build.

## Stage 4: ejecutar análisis

Step `Ejecutar análisis SonarQube`: `SonarSource/sonarqube-scan-action@v8.3.0`.

El token se recibe del entorno generado en la etapa anterior.

| Propiedad | Valor |
|---|---|
| `sonar.projectKey` | `ci-project` |
| `sonar.host.url` | `http://127.0.0.1:9000` |
| `sonar.scanner.metadataFilePath` | `${{ runner.temp }}/sonar-report-task.txt` |
| `sonar.sources` | `.` |
| `sonar.sourceEncoding` | `UTF-8` |
| `sonar.exclusions` | `**/node_modules/**,**/vendor/**,**/dist/**,**/build/**` |

Aceptación: el scanner termina correctamente y escribe `ceTaskId` en el archivo de tarea. Un error detiene la consulta de resultados, pero no los steps finales de diagnóstico, publicación y limpieza.

## Stage 5: esperar procesamiento, exportar y evaluar

Estas operaciones comparten el step Python `Esperar análisis y generar reportes`.

### Esperar procesamiento

Leer `$RUNNER_TEMP/sonar-report-task.txt` y consultar `GET /api/ce/task` usando el `ceTaskId` y autenticación Bearer.

- Intervalo: 5 segundos.
- Presupuesto de espera: 1800 segundos.
- Timeout HTTP: 60 segundos por solicitud.
- Continuar únicamente ante `SUCCESS`.
- Fallar ante `FAILED`, `CANCELED`, tiempo agotado, error HTTP o respuesta inválida.

No se reintentan errores HTTP durante esta etapa ni durante la exportación.

### Exportar resultados

Crear `$RUNNER_TEMP/sonar-reports/` y escribir JSON con indentación y codificación UTF-8:

| Archivo | Contenido u origen |
|---|---|
| `analysis-task.json` | Tarea procesada devuelta por `/api/ce/task` |
| `run.json` | Repositorio, ref, SHA, run ID, imagen, respuesta de `/api/system/status` y `ephemeral: true` |
| `quality-gate.json` | `/api/qualitygates/project_status`, consultado por `analysisId` |
| `metrics.json` | `/api/measures/component`, con `ncloc,coverage,duplicated_lines_density` |
| `issues.json` | Objeto con `total` e `issues`, a partir de `/api/issues/search` |

Consultar issues con `componentKeys=ci-project`, `resolved=false`, `ps=500` y páginas consecutivas desde 1. Terminar cuando el número exportado alcance el total. Una página vacía antes de completar el total provoca error.

Si el total supera 10000, guardar `issues-partial.json` con `complete: false` y fallar explícitamente, sin generar `issues.json`. Para exportar proyectos que exceden ese límite se debe implementar una consulta por particiones.

Los security hotspots no se incluyen: requieren un reporte adicional. Una métrica ausente, como cobertura no importada, no se inventa ni se convierte en cero. Las respuestas de gate y métricas conservan los campos de la API; la exportación de issues conserva los objetos de issues, sin los metadatos de cada página.

Al existir un único análisis en un servidor nuevo y aislado, las consultas de estado actual del proyecto corresponden a esta ejecución.

### Resumir y evaluar

Escribir en `GITHUB_STEP_SUMMARY` el Quality Gate, total de issues abiertos, métricas recibidas y nombre del artifact. Explicar que la instancia y el dashboard se eliminan al finalizar; no publicar enlaces a localhost como si fueran accesibles después del job.

Finalizar correctamente solo si el estado del gate es `OK`. Para otros estados, fallar después de escribir los reportes y el resumen.

## Stage 6: recopilar diagnóstico

Step `Recopilar diagnóstico del servidor`, con `if: always()`:

1. Crear el directorio de reportes.
2. Si existe `sonarqube-ci`, guardar `docker logs` en `server.log` y únicamente `.State` de `docker inspect` en `container-state.json`.
3. No exportar el entorno completo del contenedor ni las credenciales.

Aceptación: se intenta conservar diagnóstico tanto en éxito como en fallo, incluso si no se generaron reportes de análisis.

## Stage 7: publicar reportes

Step `Publicar reportes`, con `if: always()` y `actions/upload-artifact@v4`:

- Artifact: `sonarqube-reports`.
- Ruta: `${{ runner.temp }}/sonar-reports/`.
- Retención: 14 días.
- Sin archivos: advertencia mediante `if-no-files-found: warn`.

Aceptación: se publican los archivos disponibles aunque falle el gate o una consulta. Un artifact parcial o solo de diagnóstico no convierte el job en exitoso.

## Stage 8: eliminar instancia

Step `Eliminar instancia temporal`, con `if: always()`:

- Comprobar si existe `sonarqube-ci`.
- Ejecutar `docker rm --force --volumes sonarqube-ci` cuando exista.

Aceptación: se eliminan el contenedor y sus volúmenes anónimos después de intentar publicar los artifacts. No persisten el dashboard, proyecto ni credenciales. Si el runner se termina abruptamente o alcanza el límite global, los steps finales pueden no completarse; GitHub elimina el runner hospedado al finalizar el job.

## Verificación en el repositorio destino

1. Copiar el YAML a `.github/workflows/` en la rama predeterminada.
2. Adaptar preparación, fuentes, cobertura y scanner al lenguaje.
3. Ejecutar manualmente seleccionando esa rama, sin configurar secrets ni variables de SonarQube.
4. Confirmar arranque, creación del proyecto y envío del análisis.
5. Descargar el artifact y comprobar JSON, logs e identificación del commit.
6. Confirmar que el gate distinto de `OK` hace fallar el job conservando los archivos generados.
7. Confirmar que se ejecuta la limpieza incluso si falla el scanner o el gate.

El lint y las pruebas locales con respuestas simuladas no sustituyen una ejecución real en GitHub con Docker y el proyecto destino.

## Referencias oficiales

- [Imagen Docker oficial y tags](https://hub.docker.com/_/sonarqube).
- [Configuración del contenedor y uso de H2 para pruebas](https://docs.sonarsource.com/sonarqube-community-build/server-installation/from-docker-image/set-up-and-start-container).
- [Requisitos Linux](https://docs.sonarsource.com/sonarqube-community-build/server-installation/pre-installation/linux).
- [Acción de análisis y limitaciones por tecnología](https://github.com/SonarSource/sonarqube-scan-action).
