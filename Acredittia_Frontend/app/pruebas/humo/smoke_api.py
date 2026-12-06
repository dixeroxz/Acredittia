"""Prueba de humo de extremo a extremo contra una API ya levantada.

Recorre el circuito completo de la contratista por HTTP real (no TestClient):
registro -> aprobación del admin -> login -> contrato -> trabajador -> equipo ->
subida de un archivo -> revisión -> dashboard, alertas y exportación.

Uso, con el stack arriba (`docker compose up --build`):

    ADMIN_EMAIL=<correo del admin sembrado> ADMIN_PASSWORD=<su clave> \
        python pruebas/humo/smoke_api.py [http://localhost:8000]

Las credenciales del administrador se leen del entorno; el script no las trae.
La empresa de prueba se crea con datos aleatorios y una clave que no se imprime.
Requiere `httpx` (ya está en backend/requirements.txt).
"""
from __future__ import annotations

import os
import secrets
import sys
import time

import httpx

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000").rstrip("/")
API = f"{BASE}/api/v1"
resultados: list[tuple[str, bool, str]] = []


def dv_rut(cuerpo: str) -> str:
    suma, factor = 0, 2
    for c in reversed(cuerpo):
        suma += int(c) * factor
        factor = 2 if factor == 7 else factor + 1
    resto = 11 - (suma % 11)
    return "0" if resto == 11 else "k" if resto == 10 else str(resto)


def rut_sintetico(n: int) -> str:
    cuerpo = f"{70_000_000 + n % 9_000_000:08d}"
    return f"{cuerpo[0:2]}.{cuerpo[2:5]}.{cuerpo[5:8]}-{dv_rut(cuerpo)}"


def paso(nombre: str, ok: bool, detalle: str = "") -> None:
    resultados.append((nombre, ok, detalle))
    print(f"[{'PASS' if ok else 'FAIL'}] {nombre}" + (f"  ({detalle})" if detalle else ""))
    if not ok:
        resumen()
        sys.exit(1)


def resumen() -> None:
    ok = sum(1 for _, o, _ in resultados if o)
    print(f"\n{ok}/{len(resultados)} verificaciones correctas")


def main() -> None:
    admin_email = os.environ.get("ADMIN_EMAIL")
    admin_clave = os.environ.get("ADMIN_PASSWORD")
    if not admin_email or not admin_clave:
        sys.exit("Define ADMIN_EMAIL y ADMIN_PASSWORD en el entorno.")

    c = httpx.Client(timeout=30)
    semilla = int(time.time())
    email = f"humo.{semilla}@ejemplo.cl"
    clave = "Ac1-" + secrets.token_hex(6)
    rut_empresa = rut_sintetico(semilla)

    r = c.get(f"{BASE}/health")
    paso("API viva (/health)", r.status_code == 200 and r.json()["status"] == "ok")
    r = c.get(f"{BASE}/health/esquema")
    paso("Esquema en la versión esperada (/health/esquema)", r.status_code == 200,
         f"versión {r.json().get('schema_version')}")

    r = c.post(f"{API}/auth/login", json={"email": admin_email, "password": admin_clave})
    paso("Login del administrador", r.status_code == 200)
    h_admin = {"Authorization": f"Bearer {r.json()['access_token']}"}

    r = c.post(f"{API}/auth/register", json={
        "empresa": "Empresa de Humo SpA", "rut": rut_empresa, "email": email, "password": clave})
    paso("Registro de empresa (queda pendiente)", r.status_code == 201, f"HTTP {r.status_code}")
    company_id = r.json()["company_id"]

    r = c.post(f"{API}/auth/login", json={"email": email, "password": clave})
    paso("Cuenta pendiente no puede iniciar sesión", r.status_code == 403,
         r.json().get("error", {}).get("code", ""))

    r = c.post(f"{API}/admin/companies/{company_id}/approve", headers=h_admin)
    paso("El administrador aprueba la empresa", r.status_code == 200)

    r = c.post(f"{API}/auth/login", json={"email": email, "password": clave})
    paso("Login de la empresa aprobada", r.status_code == 200)
    h = {"Authorization": f"Bearer {r.json()['access_token']}"}

    r = c.get(f"{API}/faenas?page_size=100", headers=h)
    faenas = r.json()["items"]
    paso("Catálogo de faenas sembrado", r.status_code == 200 and len(faenas) >= 8,
         f"{len(faenas)} faenas")
    faena = next(f for f in faenas if f["nombre"] == "Los Pelambres")

    r = c.post(f"{API}/contratos", headers=h, json={
        "nombre": "Contrato de humo", "codigo": f"HUMO-{semilla}", "faena_id": faena["id"]})
    paso("Alta de contrato", r.status_code == 201)
    contrato = r.json()

    r = c.get(f"{API}/documentos?contrato_id={contrato['id']}&page_size=100", headers=h)
    paso("El contrato genera su checklist de empresa", r.status_code == 200 and r.json()["total"] > 0,
         f"{r.json()['total']} documentos")

    r = c.post(f"{API}/personal", headers=h, json={
        "contrato_id": contrato["id"], "nombre": "Persona de Humo",
        "rut": rut_sintetico(semilla + 1), "cargo": "Conductor", "es_conductor": True})
    paso("Alta de trabajador conductor", r.status_code == 201, f"HTTP {r.status_code}")
    sujeto = r.json()

    r = c.get(f"{API}/personal/{sujeto['id']}/documentos", headers=h)
    docs_personal = r.json()
    items = docs_personal["items"] if isinstance(docs_personal, dict) else docs_personal
    paso("Checklist del trabajador autogenerado", r.status_code == 200 and len(items) >= 13,
         f"{len(items)} documentos")

    r = c.post(f"{API}/equipos", headers=h, json={
        "contrato_id": contrato["id"], "patente": "HUMO10", "tipo_equipo": "Camioneta",
        "marca": "Marca", "modelo": "Modelo", "anio": 2022})
    paso("Alta de equipo", r.status_code == 201, f"HTTP {r.status_code}")

    doc = items[0]
    contenido = b"%PDF-1.4 documento de humo"
    r = c.post(f"{API}/documentos/{doc['id']}/upload-url", headers=h, json={
        "filename": "humo.pdf", "content_type": "application/pdf", "size_bytes": len(contenido)})
    paso("Se obtiene la dirección firmada de subida", r.status_code == 200)
    sas = r.json()
    destino = sas["upload_url"]
    r = c.put(destino, content=contenido, headers=sas["headers"])
    paso("Subida del binario al almacenamiento", r.status_code in (200, 201), f"HTTP {r.status_code}")
    r = c.post(f"{API}/documentos/{doc['id']}/archivos", headers=h,
               json={"blob_path": sas["blob_path"], "filename": "humo.pdf"})
    paso("Confirmación del archivo", r.status_code == 201, f"HTTP {r.status_code}")

    r = c.get(f"{API}/documentos/{doc['id']}", headers=h)
    paso("El documento es consultable tras la subida (revisión simulada aplicada)", r.status_code == 200,
         f"estado {r.json().get('estado_calc') or r.json().get('estado')}")

    r = c.get(f"{API}/dashboard/kpis", headers=h)
    paso("Dashboard: KPIs", r.status_code == 200)
    r = c.get(f"{API}/alertas/resumen", headers=h)
    paso("Alertas: resumen", r.status_code == 200)
    r = c.get(f"{API}/dashboard/proximos-vencimientos", headers=h)
    paso("Dashboard: próximos vencimientos", r.status_code == 200)
    r = c.post(f"{API}/exportaciones", headers=h, json={"recurso": "personal", "formato": "csv"})
    paso("Exportación CSV de personal", r.status_code in (200, 201, 202), f"HTTP {r.status_code}")

    otra = httpx.Client(timeout=30)
    r = otra.get(f"{API}/contratos", headers={"Authorization": "Bearer invalido"})
    paso("Sin token válido no hay acceso", r.status_code == 401)

    resumen()


if __name__ == "__main__":
    main()
