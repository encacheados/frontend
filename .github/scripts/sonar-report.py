# Espera el procesamiento del análisis, exporta gate, métricas e issues a
# $RUNNER_TEMP/sonar-reports/, escribe el resumen y falla si el gate no es OK.
import json
import os
import pathlib
import time
import urllib.parse
import urllib.request

base = os.environ["SONAR_HOST_URL"].rstrip("/")
project = os.environ["SONAR_PROJECT_KEY"]
token = os.environ["SONAR_TOKEN"]
output = pathlib.Path(os.environ["RUNNER_TEMP"]) / "sonar-reports"
output.mkdir(exist_ok=True)


def get(endpoint, **params):
    url = f"{base}/api/{endpoint}"
    if params:
        url += "?" + urllib.parse.urlencode(params)
    request = urllib.request.Request(
        url, headers={"Authorization": f"Bearer {token}"}
    )
    # URL fija: SONAR_HOST_URL (127.0.0.1 en ci.yml) más endpoints constantes
    with urllib.request.urlopen(request, timeout=60) as response:  # nosemgrep: python.lang.security.audit.dynamic-urllib-use-detected.dynamic-urllib-use-detected
        return json.load(response)


def save(name, data):
    (output / name).write_text(
        json.dumps(data, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )


task_properties = dict(
    line.split("=", 1)
    for line in pathlib.Path(
        os.path.join(os.environ["RUNNER_TEMP"], "sonar-report-task.txt")
    ).read_text().splitlines()
    if "=" in line
)

deadline = time.monotonic() + 1800
while time.monotonic() < deadline:
    task = get("ce/task", id=task_properties["ceTaskId"])["task"]
    status = task["status"]
    if status == "SUCCESS":
        break
    if status in ("FAILED", "CANCELED"):
        raise SystemExit(f"El análisis terminó con estado {status}")
    time.sleep(5)
else:
    raise SystemExit("Tiempo de espera del análisis agotado (30 minutos)")

save("analysis-task.json", task)
save("run.json", {
    "repository": os.environ["GITHUB_REPOSITORY"],
    "ref": os.environ["GITHUB_REF"],
    "sha": os.environ["GITHUB_SHA"],
    "run_id": os.environ["GITHUB_RUN_ID"],
    "image": os.environ["SONAR_IMAGE"],
    "server": get("system/status"),
    "ephemeral": True,
})

gate = get(
    "qualitygates/project_status",
    analysisId=task["analysisId"],
)
save("quality-gate.json", gate)

measures = get(
    "measures/component",
    component=project,
    metricKeys="ncloc,coverage,duplicated_lines_density",
)
save("metrics.json", measures)

issues = []
page = 1
while True:
    result = get(
        "issues/search",
        componentKeys=project,
        resolved="false",
        ps=500,
        p=page,
    )
    issues.extend(result["issues"])
    total = result["paging"]["total"]
    if total > 10000:
        save("issues-partial.json", {"total": total, "complete": False, "issues": issues})
        raise SystemExit("Más de 10000 issues: adaptar la consulta con particiones")
    if len(issues) >= total:
        break
    if not result["issues"]:
        raise SystemExit("La API devolvió una página vacía inesperada")
    page += 1

save("issues.json", {"total": total, "issues": issues})

gate_status = gate["projectStatus"]["status"]
with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as summary:
    summary.write("## Reporte SonarQube\n\n")
    summary.write(f"- Quality Gate: **{gate_status}**\n")
    summary.write(f"- Issues abiertos: **{total}**\n")
    summary.write("- Instancia local temporal: el dashboard se elimina al finalizar.\n")
    summary.write("- Reportes descargables: artifact `sonarqube-reports`.\n\n")
    summary.write("| Métrica | Valor |\n|---|---:|\n")
    for measure in measures["component"]["measures"]:
        summary.write(
            f"| {measure['metric']} | {measure.get('value', '-')} |\n"
        )

if gate_status != "OK":
    raise SystemExit(f"Quality Gate no aprobado: {gate_status}")
