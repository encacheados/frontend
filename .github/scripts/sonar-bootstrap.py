# Espera a que SonarQube local esté UP, cambia la contraseña de admin y crea
# el proyecto y un token temporales. Deja SONAR_TOKEN en GITHUB_ENV.
import base64
import json
import os
import secrets
import time
import urllib.error
import urllib.parse
import urllib.request

base = os.environ["SONAR_HOST_URL"]


def request(endpoint, password=None, data=None):
    headers = {}
    if password is not None:
        credentials = base64.b64encode(f"admin:{password}".encode()).decode()
        headers["Authorization"] = f"Basic {credentials}"
    body = None
    if data is not None:
        body = urllib.parse.urlencode(data).encode()
        headers["Content-Type"] = "application/x-www-form-urlencoded"
    req = urllib.request.Request(f"{base}/api/{endpoint}", data=body, headers=headers)
    # URL fija: SONAR_HOST_URL (127.0.0.1 en ci.yml) más endpoints constantes
    with urllib.request.urlopen(req, timeout=30) as response:  # nosemgrep: python.lang.security.audit.dynamic-urllib-use-detected.dynamic-urllib-use-detected
        content = response.read()
        return json.loads(content) if content else None


deadline = time.monotonic() + 900
while time.monotonic() < deadline:
    try:
        if request("system/status")["status"] == "UP":
            break
    except (urllib.error.URLError, TimeoutError, ConnectionError):
        pass
    time.sleep(5)
else:
    raise SystemExit("SonarQube no inició dentro de 15 minutos")

password = "Ci1!" + secrets.token_hex(24)
print(f"::add-mask::{password}", flush=True)
request("users/change_password", password="admin", data={
    "login": "admin", "previousPassword": "admin", "password": password,
})
request("projects/create", password=password, data={
    "project": os.environ["SONAR_PROJECT_KEY"],
    "name": os.environ["GITHUB_REPOSITORY"],
    "visibility": "private",
})
token = request("user_tokens/generate", password=password, data={
    "name": "ci-ephemeral", "type": "USER_TOKEN",
})["token"]
print(f"::add-mask::{token}", flush=True)
with open(os.environ["GITHUB_ENV"], "a") as environment:
    environment.write(f"SONAR_TOKEN={token}\n")
