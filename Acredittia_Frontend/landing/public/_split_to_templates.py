#!/usr/bin/env python3
"""
Extrae el monolito index.html → landing/public/templates/
Sin modificar el original. Solo para revisión.
"""
from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "index.html"
OUT = ROOT / "templates"


def write(rel: str, content: str) -> None:
    path = OUT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    # quitar indentación típica de 2 espacios del <style>
    path.write_text(content, encoding="utf-8")
    print(f"  + {rel} ({len(content.splitlines())} líneas)")


def slice_lines(lines: list[str], start: int, end: int) -> str:
    """1-indexed inclusive start, exclusive end."""
    return "".join(lines[start - 1 : end - 1])


def find_line(lines: list[str], needle: str, start: int = 1) -> int:
    for i in range(start - 1, len(lines)):
        if needle in lines[i]:
            return i + 1
    raise ValueError(f"No encontrado: {needle!r} desde {start}")


def find_exact_comment(js_lines: list[str], header: str) -> int | None:
    """Busca un comentario de sección que contenga exactamente el header."""
    for i, l in enumerate(js_lines):
        s = l.strip()
        if s.startswith("/*") and header in s:
            return i
    return None


def find_fn(js_lines: list[str], name: str) -> int | None:
    """Busca 'function name(' exactamente (no prefijos)."""
    target = f"function {name}("
    async_target = f"async function {name}("
    for i, l in enumerate(js_lines):
        s = l.strip()
        if s.startswith(target) or s.startswith(async_target):
            return i
    return None


def wrap_html(title: str, body: str, css: list[str], scripts: list[str] | None = None) -> str:
    css_tags = "\n".join(f'  <link rel="stylesheet" href="{c}">' for c in css)
    script_tags = "\n".join(f'  <script src="{s}"></script>' for s in (scripts or []))
    return f"""<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{title} — ACREDITTIA (template revisión)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
{css_tags}
</head>
<body>
{body}
{script_tags}
</body>
</html>
"""


def clear_out() -> None:
    if OUT.exists():
        for p in sorted(OUT.rglob("*"), reverse=True):
            if p.is_file():
                p.unlink()
            elif p.is_dir():
                p.rmdir()
    OUT.mkdir(parents=True, exist_ok=True)


def main() -> None:
    print(f"Leyendo {SRC}…")
    lines = SRC.read_text(encoding="utf-8").splitlines(True)
    print(f"Total: {len(lines)} lineas -> {OUT}")
    clear_out()

    style_open = find_line(lines, "<style>")
    style_close = find_line(lines, "</style>")
    css_all = slice_lines(lines, style_open + 1, style_close)

    login_start = find_line(lines, 'id="login-screen"')
    landing_start = find_line(lines, 'id="landing"')
    app_start = find_line(lines, 'id="app"')
    modal_start = find_line(lines, 'id="modalroot"')
    main_script = find_line(lines, "<script>", app_start)
    script_end = find_line(lines, "</script>", main_script)

    # ── CSS ─────────────────────────────────────────────────────────
    print("\n[CSS]")
    write("css/00-all.css", css_all)  # copia completa para no perder nada

    # Cortes por comentarios reales del archivo (líneas del style, 1-based relative a css_all)
    css_lines = css_all.splitlines(True)

    def css_marker(text: str) -> int:
        for i, l in enumerate(css_lines):
            if text in l:
                return i
        raise ValueError(text)

    m = {
        "landing": css_marker("/* ===== LANDING ===== */"),
        "app": css_marker("/* ===== APP ===== */"),
        "shell": css_marker("/* =================== APP DARK SHELL =================== */"),
        "login": css_marker("/* ===== LOGIN SCREEN ===== */"),
        "admin": css_marker("/* ===== ADMIN PANEL ===== */"),
        "landing2": css_marker("/* ===== LANDING REDISEÑO"),
        "mobile": css_marker("/* ===== MOBILE EXTRAS ===== */"),
    }
    # mockups: buscar .mock-section o similar
    mock_i = next((i for i, l in enumerate(css_lines) if ".mock-section" in l or ".browser-frame" in l), m["landing2"] + 100)

    cuts = [
        ("css/01-tokens-base.css", 0, m["landing"]),
        ("css/02-landing-v1.css", m["landing"], m["app"]),
        ("css/03-app-legacy.css", m["app"], m["shell"]),
        ("css/04-app-shell.css", m["shell"], m["login"]),
        ("css/05-login.css", m["login"], m["admin"]),
        ("css/06-admin.css", m["admin"], m["landing2"]),
        ("css/07-landing-redesign.css", m["landing2"], mock_i),
        ("css/08-mockups.css", mock_i, m["mobile"]),
        ("css/09-mobile.css", m["mobile"], len(css_lines)),
    ]
    for rel, a, b in cuts:
        write(rel, "".join(css_lines[a:b]))

    # ── HTML partials ───────────────────────────────────────────────
    print("\n[HTML partials]")
    login_html = slice_lines(lines, login_start, landing_start)
    landing_html = slice_lines(lines, landing_start, app_start)
    app_html = slice_lines(lines, app_start, modal_start)
    modal_toast = slice_lines(lines, modal_start, main_script)

    write("partials/login-screen.html", login_html)
    write("partials/landing.html", landing_html)
    write("partials/app-shell.html", app_html)
    write("partials/modal-toast.html", modal_toast)

    mock_ids = [
        "mock-dashboard",
        "mock-docs",
        "mock-personal",
        "mock-equipos",
        "mock-faenas",
        "mock-reportes",
        "mock-alertas",
    ]
    for idx, mid in enumerate(mock_ids):
        s = find_line(lines, f'id="{mid}"')
        if idx + 1 < len(mock_ids):
            e = find_line(lines, f'id="{mock_ids[idx + 1]}"')
        else:
            # fin de mockups: stats-band2 o hub
            try:
                e = find_line(lines, 'class="stats-band2"', s)
            except ValueError:
                e = find_line(lines, 'id="hub', s) if False else s + 250
                try:
                    e = find_line(lines, "stats-band2", s)
                except ValueError:
                    e = min(s + 300, app_start)
        write(f"partials/mocks/{mid}.html", slice_lines(lines, s, e))

    # ── JS ──────────────────────────────────────────────────────────
    print("\n[JS]")
    js_all = slice_lines(lines, main_script + 1, script_end)
    write("js/00-all.js", js_all)  # copia completa

    fb = [l for l in lines if "gstatic.com/firebasejs" in l]
    if fb:
        write("js/vendor-firebase-cdn.txt", "".join(fb))

    js_lines = js_all.splitlines(True)

    # Orden estricto por comentarios de sección (evita colisiones de nombres)
    section_files: list[tuple[str, str]] = [
        ("js/core/01-firebase-config.js", "FIREBASE CONFIG"),
        ("js/core/02-auth.js", "AUTH STATE"),
        ("js/core/03-login-register.js", "LOGIN / REGISTER"),
        ("js/core/04-show-app.js", "SHOW APP"),
        ("js/core/05-company-data.js", "COMPANY DATA"),
        ("js/core/06-admin.js", "ADMIN VIEWS"),
        ("js/core/07-sidebar-logout.js", "SIDEBAR LOGOUT"),
        ("js/core/08-firestore-sync.js", "FIRESTORE REAL-TIME SYNC"),
        ("js/core/09-demo-persistence.js", "DEMO PERSISTENCE"),
        ("js/core/10-fecha.js", "FECHA"),
        ("js/core/11-categorias.js", "CATEGORÍAS"),
        ("js/core/12-plantillas-req-data.js", "PLANTILLAS DE REQUISITOS ==="),
        ("js/core/13-docs-ejemplo.js", "DOCUMENTOS DE EJEMPLO"),
        ("js/core/14-faenas-data.js", "FAENAS DE CHILE"),
        ("js/core/15-contratos-data.js", "CONTRATOS / PROYECTOS"),
        ("js/core/16-rosters.js", "ROSTERS (datos ficticios)"),
        ("js/core/17-estado-docs.js", "ESTADO DOC / ALERTAS"),
        ("js/core/18-empresa-state.js", "EMPRESA (estado a nivel contrato)"),
        ("js/core/19-nav-render.js", "NAV / RENDER"),
        ("js/core/20-stats.js", "ESTADÍSTICAS GLOBALES"),
        ("js/views/dashboard.js", "DASHBOARD"),
        ("js/views/personas.js", "PERSONAS (global"),
        ("js/views/equipos-global.js", "EQUIPOS GLOBAL"),
        ("js/views/alertas.js", "ALERTAS (global)"),
        ("js/views/faenas-panel.js", "FAENAS (panel)"),
        ("js/views/contratos-table.js", "CONTRATOS TABLE"),
        ("js/views/personal-table.js", "PERSONAL TABLE"),
        ("js/views/equipos-table.js", "EQUIPOS TABLE"),
        ("js/views/requisitos-table.js", "REQUISITOS TABLE"),
        ("js/views/mandantes.js", "MANDANTES"),
        ("js/views/cargos.js", "CARGOS"),
        ("js/views/plantillas.js", "PLANTILLAS DE REQUISITOS (vista)"),
        ("js/views/alertas-table.js", "ALERTAS TABLE"),
        ("js/views/reportes.js", "REPORTES"),
        ("js/views/calendario.js", "CALENDARIO"),
        ("js/views/integraciones.js", "INTEGRACIONES"),
        ("js/views/placeholders.js", "PLACEHOLDERS"),
        ("js/views/cuadricula.js", "VISTA CUADRÍCULA"),
        ("js/views/contrato-detalle.js", "CONTRACT DETAIL"),
        ("js/views/plataformas.js", "PLATAFORMAS POR CONTRATO"),
        ("js/views/requisitos-contrato.js", "REQUISITOS POR CONTRATO"),
        ("js/views/requisitos-terreno.js", "REQUISITOS EN TERRENO"),
        ("js/core/21-acciones-docs.js", "ACCIONES DOCS"),
        ("js/core/22-agregar-nuevo.js", "AGREGAR NUEVO"),
        ("js/core/23-documento-ejemplo.js", "DOCUMENTO EJEMPLO"),
        ("js/core/24-toast.js", "TOAST"),
        ("js/landing/hero-video.js", "HERO VIDEO CAROUSEL"),
        ("js/landing/i18n.js", "LANDING i18n"),
        ("js/landing/hero-search.js", "HERO SEARCH BOX"),
        ("js/landing/hero-bg.js", "HERO BACKGROUND SLIDESHOW"),
        ("js/landing/mockup-tabs.js", "MOCKUP TABS"),
        ("js/core/25-mobile.js", "MOBILE FUNCTIONS"),
        ("js/core/26-seed-demo.js", "DEMO SEED DATA"),
        ("js/landing/init-landing.js", "INIT LANDING"),
    ]

    # Funciones sueltas entre placeholders y cuadricula / después
    fn_files: list[tuple[str, str]] = [
        ("js/views/proyectos.js", "viewProyectos"),
        ("js/views/faenas.js", "viewFaenas"),
        ("js/views/contratos.js", "viewContratos"),
        ("js/views/cats.js", "viewCats"),
        ("js/views/roster.js", "viewRoster"),
        ("js/views/detalle.js", "viewDetalle"),
        ("js/views/empresa.js", "viewEmpresa"),
    ]

    positions: list[tuple[int, str]] = []
    for rel, header in section_files:
        # plantillas data vs vista: header más específico
        idx = find_exact_comment(js_lines, header.replace(" ===", ""))
        if idx is None and "PLANTILLAS DE REQUISITOS ===" in header:
            # primer comentario plantillas (data), no el de vista
            for i, l in enumerate(js_lines):
                if "PLANTILLAS DE REQUISITOS" in l and "(vista)" not in l:
                    idx = i
                    break
        if idx is None:
            print(f"  ! sin marcador: {header}")
            continue
        positions.append((idx, rel))

    for rel, fn in fn_files:
        idx = find_fn(js_lines, fn)
        if idx is None:
            print(f"  ! sin función: {fn}")
            continue
        positions.append((idx, rel))

    positions.sort(key=lambda x: x[0])
    # dedupe same start
    seen_pos: set[int] = set()
    uniq: list[tuple[int, str]] = []
    for pos, rel in positions:
        if pos in seen_pos:
            continue
        seen_pos.add(pos)
        uniq.append((pos, rel))
    positions = uniq

    if positions and positions[0][0] > 0:
        write("js/core/00-preamble.js", "".join(js_lines[: positions[0][0]]))

    for i, (start, rel) in enumerate(positions):
        end = positions[i + 1][0] if i + 1 < len(positions) else len(js_lines)
        write(rel, "".join(js_lines[start:end]))

    # Inline demos en landing
    print("\n[JS landing inline]")
    i = landing_start
    n = 0
    while i < app_start:
        if lines[i - 1].strip() == "<script>" or (
            lines[i - 1].strip().startswith("<script>") and "src=" not in lines[i - 1]
        ):
            j = i
            while j <= app_start and "</script>" not in lines[j - 1]:
                j += 1
            n += 1
            write(f"js/landing/inline-demo-{n:02d}.js", slice_lines(lines, i + 1, j))
            i = j + 1
        else:
            i += 1

    # ── Pages ───────────────────────────────────────────────────────
    print("\n[Pages]")
    css_pages_landing = [
        "../css/01-tokens-base.css",
        "../css/02-landing-v1.css",
        "../css/07-landing-redesign.css",
        "../css/08-mockups.css",
        "../css/09-mobile.css",
    ]
    css_app = [
        "../css/01-tokens-base.css",
        "../css/03-app-legacy.css",
        "../css/04-app-shell.css",
        "../css/05-login.css",
        "../css/06-admin.css",
        "../css/09-mobile.css",
    ]

    write(
        "pages/00-landing.html",
        wrap_html("Landing", landing_html, css_pages_landing, ["../js/landing/mockup-tabs.js"]),
    )
    write(
        "pages/01-login.html",
        wrap_html("Login", login_html, ["../css/01-tokens-base.css", "../css/05-login.css"]),
    )
    write(
        "pages/02-app-shell.html",
        wrap_html("App shell", app_html + modal_toast, css_app),
    )

    view_pages = [
        ("dashboard", "js/views/dashboard.js", "Dashboard"),
        ("contratos", "js/views/contratos-table.js", "Contratos"),
        ("personal", "js/views/personal-table.js", "Personal"),
        ("equipos", "js/views/equipos-global.js", "Equipos"),
        ("faenas", "js/views/faenas-panel.js", "Faenas"),
        ("alertas", "js/views/alertas-table.js", "Alertas"),
        ("reportes", "js/views/reportes.js", "Reportes"),
        ("calendario", "js/views/calendario.js", "Calendario"),
        ("mandantes", "js/views/mandantes.js", "Mandantes"),
        ("cargos", "js/views/cargos.js", "Cargos"),
        ("requisitos", "js/views/requisitos-table.js", "Requisitos"),
        ("plantillas", "js/views/plantillas.js", "Plantillas"),
        ("integraciones", "js/views/integraciones.js", "Integraciones"),
        ("contrato-detalle", "js/views/cats.js", "Detalle contrato"),
        ("roster", "js/views/roster.js", "Roster"),
        ("sujeto-detalle", "js/views/detalle.js", "Detalle sujeto"),
        ("empresa", "js/views/empresa.js", "Empresa docs"),
        ("admin", "js/core/06-admin.js", "Admin"),
        ("proyectos", "js/views/proyectos.js", "Proyectos"),
    ]

    for slug, js_rel, title in view_pages:
        note = f"""
<div style="padding:14px 20px;background:#EEF2FF;border-bottom:1px solid #C7D2FE;font-family:system-ui,sans-serif">
  <strong>Revisión — {title}</strong>
  <p style="margin:6px 0 0;color:#475569;font-size:.88rem">
    Markup de la vista en <code>{js_rel}</code> (template strings).
    Shell en <code>partials/app-shell.html</code>. CSS completo de respaldo: <code>css/00-all.css</code>.
  </p>
</div>
"""
        scripts = [f"../{js_rel}"] if (OUT / js_rel).exists() else []
        write(
            f"pages/app-{slug}.html",
            wrap_html(title, note + app_html + modal_toast, css_app, scripts),
        )

    for mid in mock_ids:
        p = OUT / f"partials/mocks/{mid}.html"
        if p.exists():
            write(
                f"pages/{mid}.html",
                wrap_html(mid, p.read_text(encoding="utf-8"), css_pages_landing),
            )

    # README
    tree = []
    for p in sorted(OUT.rglob("*")):
        if p.is_file() and p.name != "README.md":
            n = len(p.read_text(encoding="utf-8", errors="ignore").splitlines())
            tree.append(f"- `{p.relative_to(OUT).as_posix()}` — {n} líneas")

    write(
        "README.md",
        f"""# Templates — extracción de revisión

> **El archivo original `landing/public/index.html` NO se modificó.**
> Esta carpeta es solo para que revises cada pieza por separado.

## Empieza aquí

| Qué quieres revisar | Dónde |
|---------------------|-------|
| Landing completa | `pages/00-landing.html` |
| Login | `pages/01-login.html` |
| Shell de la app (sidebar/header) | `pages/02-app-shell.html` |
| Cada vista de la app | `pages/app-*.html` + el JS enlazado en `js/views/` |
| Mockups de marketing | `pages/mock-*.html` |
| CSS completo (sin perder nada) | `css/00-all.css` |
| JS completo (sin perder nada) | `js/00-all.js` |

## Nota sobre las vistas de la app

En el monolito, Dashboard/Contratos/Personal/etc. **no son HTML estático**:
se generan con funciones `view*()` en JavaScript. Por eso:

1. Abre `pages/app-dashboard.html` → ves el shell.
2. Abre `js/views/dashboard.js` → ahí está el HTML de la vista (template strings).

## Regenerar

```bash
python landing/public/_split_to_templates.py
```

## Árbol

{chr(10).join(tree)}
""",
    )
    print("\nListo -> landing/public/templates/README.md")


if __name__ == "__main__":
    main()
