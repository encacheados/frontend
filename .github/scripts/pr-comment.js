// Arma en Markdown el comentario que el bot publica en cada PR: estado de los checks,
// hallazgos de Semgrep, vulnerabilidades de Trivy, reporte de SonarQube y cobertura.
// Lo usa el job pr-comment del CI.
//
// Entradas (variables de entorno):
//   RESULT_SEMGREP, RESULT_TRIVY, RESULT_LINT, RESULT_TYPECHECK, RESULT_TEST, RESULT_BUILD,
//   RESULT_E2E, RESULT_SONARQUBE
//                  resultado de cada job (success, failure, cancelled, skipped)
//   SEMGREP_JSON   ruta al semgrep.json descargado del artifact (opcional)
//   TRIVY_JSON     ruta al trivy-report.json descargado del artifact (opcional)
//   SONAR_DIR      carpeta con los JSON del artifact sonarqube-reports (opcional)
//   COVERAGE_JSON  ruta al coverage-summary.json (por defecto coverage/coverage-summary.json)
//   HEAD_SHA       último commit de la rama del PR (opcional)
//   GITHUB_SHA, GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID  los define GitHub Actions
//
// Salida: el Markdown del comentario por stdout.
import fs from 'node:fs';
import path from 'node:path';

// Permite encontrar y actualizar el mismo comentario en cada push.
// Debe ser idéntico al que busca el job pr-comment en ci.yml.
const MARCADOR = '<!-- trace-frontend-pr-bot -->';
// Mismo mínimo que coverage.thresholds en vite.config.ts; si cambia allá, cambiarlo aquí
const UMBRAL = 75;
const MAX_HALLAZGOS = 20;
const MAX_ISSUES = 10;
const MAX_LARGO_CELDA = 150;

const ESTADOS = {
	success: '✅ pasó',
	failure: '❌ falló',
	cancelled: '⚪ cancelado',
	skipped: '⏭️ omitido'
};

const SEVERIDADES_TRIVY = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'UNKNOWN'];
const SEVERIDADES_SONAR = ['BLOCKER', 'HIGH', 'MEDIUM', 'LOW', 'INFO'];
// SonarQube 10+ informa la severidad en impacts; las versiones antiguas en severity
const SEVERIDAD_SONAR_ANTIGUA = {
	BLOCKER: 'BLOCKER',
	CRITICAL: 'HIGH',
	MAJOR: 'MEDIUM',
	MINOR: 'LOW',
	INFO: 'INFO'
};
const METRICAS_SONAR = {
	ncloc: 'Líneas de código',
	coverage: 'Cobertura (%)',
	duplicated_lines_density: 'Duplicación (%)'
};
const METRICAS_COBERTURA = ['statements', 'branches', 'functions', 'lines'];

const env = process.env;
const repoUrl = `${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}`;
const runUrl = `${repoUrl}/actions/runs/${env.GITHUB_RUN_ID}`;
// En PRs, GITHUB_SHA es el merge temporal; HEAD_SHA es el último commit de la rama
const sha = env.HEAD_SHA || env.GITHUB_SHA || '';

const checks = [
	{ nombre: 'Semgrep', resultado: env.RESULT_SEMGREP },
	{ nombre: 'Trivy', resultado: env.RESULT_TRIVY },
	{ nombre: 'Lint', resultado: env.RESULT_LINT },
	{ nombre: 'Typecheck', resultado: env.RESULT_TYPECHECK },
	{ nombre: 'Tests', resultado: env.RESULT_TEST },
	{ nombre: 'Build', resultado: env.RESULT_BUILD },
	{ nombre: 'E2E', resultado: env.RESULT_E2E },
	{ nombre: 'SonarQube', resultado: env.RESULT_SONARQUBE }
];

// --- Utilidades ---

// Devuelve null si el archivo no existe (el job que lo genera no alcanzó a terminar)
function leerJson(archivo) {
	if (!archivo || !fs.existsSync(archivo)) return null;
	return JSON.parse(fs.readFileSync(archivo, 'utf8'));
}

// Deja el texto en una sola línea apta para una celda de tabla
function celda(texto) {
	const linea = String(texto).split('\n')[0].replace(/\|/g, '\\|');
	return linea.length > MAX_LARGO_CELDA ? `${linea.slice(0, MAX_LARGO_CELDA)}…` : linea;
}

function tabla(encabezados, filas) {
	const fila = (columnas) => `| ${columnas.join(' | ')} |`;
	const separador = `|${encabezados.map(() => '---').join('|')}|`;
	return [fila(encabezados), separador, ...filas.map(fila)];
}

// Link a la línea del archivo en el commit del PR, por ejemplo [`src/a.ts:3`](...#L3)
function enlaceArchivo(archivo, linea) {
	const ubicacion = linea ? `${archivo}:${linea}` : archivo;
	const url = `${repoUrl}/blob/${sha}/${archivo}${linea ? `#L${linea}` : ''}`;
	return `[\`${ubicacion}\`](${url})`;
}

function plural(cantidad, singular, pluralTexto) {
	return cantidad === 1 ? `1 ${singular}` : `${cantidad} ${pluralTexto}`;
}

// Aviso de los elementos que no entraron en la tabla
function avisoRestantes(total, mostrados, dondeVer) {
	const restantes = total - mostrados;
	return restantes > 0 ? ['', `…y ${restantes} más. El detalle está en ${dondeVer}.`] : [];
}

function contarPorSeveridad(elementos, severidades, severidadDe) {
	const conteo = Object.fromEntries(severidades.map((s) => [s, 0]));
	for (const elemento of elementos) conteo[severidadDe(elemento)] += 1;
	return severidades.map((s) => `${s} ${conteo[s]}`).join(' · ');
}

function sinDatos(titulo, motivo) {
	return `### ${titulo}\n\nSin datos: ${motivo}.`;
}

// --- Secciones ---

function seccionChecks() {
	const filas = checks.map(({ nombre, resultado }) => [
		nombre,
		ESTADOS[resultado] || `❔ ${resultado || 'sin datos'}`
	]);
	return tabla(['Check', 'Estado'], filas).join('\n');
}

function seccionSemgrep() {
	const reporte = leerJson(env.SEMGREP_JSON);
	if (!reporte) return sinDatos('Semgrep', 'el escaneo no alcanzó a terminar');

	const { results } = reporte;
	if (results.length === 0) return '### Semgrep\n\n✅ Sin hallazgos nuevos.';

	const filas = results
		.slice(0, MAX_HALLAZGOS)
		.map((r) => [
			enlaceArchivo(r.path, r.start.line),
			`\`${r.check_id}\``,
			r.extra.severity,
			celda(r.extra.message)
		]);

	return [
		`### Semgrep: ${plural(results.length, 'hallazgo nuevo', 'hallazgos nuevos')}`,
		'',
		...tabla(['Ubicación', 'Regla', 'Severidad', 'Mensaje'], filas),
		...avisoRestantes(results.length, filas.length, 'el resumen del run'),
		'',
		'Si es un falso positivo, agrega `// nosemgrep: <regla>` en la línea anterior y justifica el motivo.'
	].join('\n');
}

function seccionTrivy() {
	const reporte = leerJson(env.TRIVY_JSON);
	if (!reporte) return sinDatos('Trivy', 'el escaneo no alcanzó a terminar');

	const vulnerabilidades = (reporte.Results || []).flatMap((r) => r.Vulnerabilities || []);
	const resumen = contarPorSeveridad(
		vulnerabilidades,
		SEVERIDADES_TRIVY,
		(v) => v.Severity || 'UNKNOWN'
	);
	const graves = vulnerabilidades.filter((v) => v.Severity === 'CRITICAL' || v.Severity === 'HIGH');
	if (graves.length === 0) {
		return `### Trivy\n\n✅ Sin vulnerabilidades HIGH ni CRITICAL.\n\n${resumen}`;
	}

	const filas = graves
		.slice(0, MAX_HALLAZGOS)
		.map((v) => [
			v.Severity,
			`\`${v.PkgName}@${v.InstalledVersion}\``,
			v.FixedVersion || 'sin corrección',
			v.PrimaryURL ? `[${v.VulnerabilityID}](${v.PrimaryURL})` : v.VulnerabilityID,
			celda(v.Title || '')
		]);

	return [
		`### Trivy: ${plural(graves.length, 'vulnerabilidad', 'vulnerabilidades')} HIGH o CRITICAL`,
		'',
		resumen,
		'',
		...tabla(['Severidad', 'Paquete', 'Corregida en', 'ID', 'Título'], filas),
		...avisoRestantes(graves.length, filas.length, 'el artifact `trivy-report`')
	].join('\n');
}

function severidadIssue(issue) {
	const impactos = (issue.impacts || []).map((i) => i.severity);
	return (
		SEVERIDADES_SONAR.find((s) => impactos.includes(s)) ||
		SEVERIDAD_SONAR_ANTIGUA[issue.severity] ||
		'INFO'
	);
}

function condicionesFallidasSonar(gate) {
	const fallidas = (gate.projectStatus.conditions || []).filter((c) => c.status !== 'OK');
	if (fallidas.length === 0) return [];

	const filas = fallidas.map((c) => [
		c.metricKey,
		c.actualValue ?? '-',
		`${c.comparator} ${c.errorThreshold}`
	]);
	return [...tabla(['Condición que falló', 'Valor', 'Umbral'], filas), ''];
}

function metricasSonar(metricas) {
	if (!metricas) return [];

	const valores = metricas.component.measures.map(
		(m) => `${METRICAS_SONAR[m.metric] || m.metric}: ${m.value ?? '-'}`
	);
	// SonarQube Community no analiza los .svelte: la cobertura es solo de los .ts y .js
	return [valores.join(' · '), '', '_SonarQube no analiza los archivos `.svelte`._', ''];
}

function issuesSonar(issues) {
	if (!issues) return [];
	if (issues.total === 0) return ['✅ Sin issues abiertos.'];

	const resumen = contarPorSeveridad(issues.issues, SEVERIDADES_SONAR, severidadIssue);
	const prioridad = (issue) => SEVERIDADES_SONAR.indexOf(severidadIssue(issue));
	const filas = [...issues.issues]
		.sort((a, b) => prioridad(a) - prioridad(b))
		.slice(0, MAX_ISSUES)
		.map((i) => [
			// component viene como "ci-project:src/ruta/archivo.ts"
			enlaceArchivo(i.component.split(':').slice(1).join(':'), i.line),
			`\`${i.rule}\``,
			severidadIssue(i),
			celda(i.message)
		]);

	return [
		`Issues abiertos: ${issues.total} (${resumen})`,
		'',
		...tabla(['Ubicación', 'Regla', 'Severidad', 'Mensaje'], filas),
		...avisoRestantes(issues.total, MAX_ISSUES, 'el artifact `sonarqube-reports`')
	];
}

function seccionSonar() {
	const dir = env.SONAR_DIR;
	const gate = dir && leerJson(path.join(dir, 'quality-gate.json'));
	if (!gate) return sinDatos('SonarQube', 'el análisis no alcanzó a terminar');

	const estado = gate.projectStatus.status;
	return [
		`### SonarQube: Quality Gate ${estado === 'OK' ? '✅ OK' : `❌ ${estado}`}`,
		'',
		...condicionesFallidasSonar(gate),
		...metricasSonar(leerJson(path.join(dir, 'metrics.json'))),
		...issuesSonar(leerJson(path.join(dir, 'issues.json')))
	]
		.join('\n')
		.trimEnd();
}

function seccionCobertura() {
	const titulo = `Cobertura (mínimo ${UMBRAL} %)`;
	const reporte = leerJson(env.COVERAGE_JSON || 'coverage/coverage-summary.json');
	if (!reporte) return sinDatos(titulo, 'los tests no generaron el reporte');

	const filas = METRICAS_COBERTURA.map((metrica) => {
		const { pct, covered, total } = reporte.total[metrica];
		// pct es 'Unknown' cuando no hay nada que medir
		const bajoUmbral = typeof pct === 'number' && pct < UMBRAL;
		return [metrica, `${bajoUmbral ? '❌ ' : ''}${pct} %`, `${covered} / ${total}`];
	});
	return [`### ${titulo}`, '', ...tabla(['Métrica', 'Cobertura', 'Cubierto / Total'], filas)].join(
		'\n'
	);
}

console.log(`${MARCADOR}
## 🤖 Resultado del CI · \`${sha.slice(0, 7)}\`

${seccionChecks()}

${seccionSemgrep()}

${seccionTrivy()}

${seccionSonar()}

${seccionCobertura()}

[Ver el run completo](${runUrl})`);
