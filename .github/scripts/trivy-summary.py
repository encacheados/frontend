# Resume trivy-report.json en el resumen del run y falla si hay HIGH o CRITICAL.
import collections
import json
import os

with open("trivy-report.json") as report:
    data = json.load(report)

vulnerabilities = [
    vulnerability
    for result in (data.get("Results") or [])
    for vulnerability in (result.get("Vulnerabilities") or [])
]
counts = collections.Counter(
    vulnerability.get("Severity", "UNKNOWN")
    for vulnerability in vulnerabilities
)

with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as summary:
    summary.write("## Vulnerabilidades en dependencias\n\n")
    summary.write("| Severidad | Hallazgos |\n|---|---:|\n")
    for severity in ("CRITICAL", "HIGH", "MEDIUM", "LOW", "UNKNOWN"):
        summary.write(f"| {severity} | {counts[severity]} |\n")
    summary.write("\nReporte completo: artifact `trivy-report`.\n")

if counts["HIGH"] or counts["CRITICAL"]:
    raise SystemExit("Se encontraron vulnerabilidades HIGH o CRITICAL.")
