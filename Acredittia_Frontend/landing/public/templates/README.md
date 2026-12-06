# Templates — extracción de revisión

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

- `css/00-all.css` — 1478 líneas
- `css/01-tokens-base.css` — 21 líneas
- `css/02-landing-v1.css` — 64 líneas
- `css/03-app-legacy.css` — 234 líneas
- `css/04-app-shell.css` — 406 líneas
- `css/05-login.css` — 26 líneas
- `css/06-admin.css` — 31 líneas
- `css/07-landing-redesign.css` — 195 líneas
- `css/08-mockups.css` — 312 líneas
- `css/09-mobile.css` — 189 líneas
- `js/00-all.js` — 5822 líneas
- `js/core/00-preamble.js` — 1 líneas
- `js/core/01-firebase-config.js` — 34 líneas
- `js/core/02-auth.js` — 50 líneas
- `js/core/03-login-register.js` — 168 líneas
- `js/core/04-show-app.js` — 20 líneas
- `js/core/05-company-data.js` — 34 líneas
- `js/core/06-admin.js` — 135 líneas
- `js/core/07-sidebar-logout.js` — 29 líneas
- `js/core/08-firestore-sync.js` — 55 líneas
- `js/core/09-demo-persistence.js` — 83 líneas
- `js/core/10-fecha.js` — 7 líneas
- `js/core/11-categorias.js` — 7 líneas
- `js/core/12-plantillas-req-data.js` — 168 líneas
- `js/core/13-docs-ejemplo.js` — 210 líneas
- `js/core/14-faenas-data.js` — 88 líneas
- `js/core/15-contratos-data.js` — 76 líneas
- `js/core/16-rosters.js` — 52 líneas
- `js/core/17-estado-docs.js` — 26 líneas
- `js/core/18-empresa-state.js` — 7 líneas
- `js/core/19-nav-render.js` — 103 líneas
- `js/core/20-stats.js` — 16 líneas
- `js/core/21-acciones-docs.js` — 87 líneas
- `js/core/22-agregar-nuevo.js` — 293 líneas
- `js/core/23-documento-ejemplo.js` — 101 líneas
- `js/core/24-toast.js` — 5 líneas
- `js/core/25-mobile.js` — 47 líneas
- `js/core/26-seed-demo.js` — 201 líneas
- `js/landing/hero-bg.js` — 46 líneas
- `js/landing/hero-search.js` — 27 líneas
- `js/landing/hero-video.js` — 76 líneas
- `js/landing/i18n.js` — 598 líneas
- `js/landing/init-landing.js` — 9 líneas
- `js/landing/inline-demo-01.js` — 35 líneas
- `js/landing/inline-demo-02.js` — 106 líneas
- `js/landing/inline-demo-03.js` — 58 líneas
- `js/landing/inline-demo-04.js` — 7 líneas
- `js/landing/inline-demo-05.js` — 93 líneas
- `js/landing/inline-demo-06.js` — 25 líneas
- `js/landing/inline-demo-07.js` — 15 líneas
- `js/landing/mockup-tabs.js` — 10 líneas
- `js/vendor-firebase-cdn.txt` — 3 líneas
- `js/views/alertas-table.js` — 72 líneas
- `js/views/alertas.js` — 89 líneas
- `js/views/calendario.js` — 104 líneas
- `js/views/cargos.js` — 64 líneas
- `js/views/cats.js` — 116 líneas
- `js/views/contrato-detalle.js` — 72 líneas
- `js/views/contratos-table.js` — 58 líneas
- `js/views/contratos.js` — 39 líneas
- `js/views/cuadricula.js` — 48 líneas
- `js/views/dashboard.js` — 175 líneas
- `js/views/detalle.js` — 123 líneas
- `js/views/empresa.js` — 33 líneas
- `js/views/equipos-global.js` — 93 líneas
- `js/views/equipos-table.js` — 66 líneas
- `js/views/faenas-panel.js` — 75 líneas
- `js/views/faenas.js` — 60 líneas
- `js/views/integraciones.js` — 74 líneas
- `js/views/mandantes.js` — 57 líneas
- `js/views/personal-table.js` — 64 líneas
- `js/views/personas.js` — 28 líneas
- `js/views/placeholders.js` — 47 líneas
- `js/views/plantillas.js` — 51 líneas
- `js/views/plataformas.js` — 77 líneas
- `js/views/proyectos.js` — 61 líneas
- `js/views/reportes.js` — 69 líneas
- `js/views/requisitos-contrato.js` — 211 líneas
- `js/views/requisitos-table.js` — 70 líneas
- `js/views/requisitos-terreno.js` — 828 líneas
- `js/views/roster.js` — 29 líneas
- `pages/00-landing.html` — 3299 líneas
- `pages/01-login.html` — 57 líneas
- `pages/02-app-shell.html` — 104 líneas
- `pages/app-admin.html` — 112 líneas
- `pages/app-alertas.html` — 112 líneas
- `pages/app-calendario.html` — 112 líneas
- `pages/app-cargos.html` — 112 líneas
- `pages/app-contrato-detalle.html` — 112 líneas
- `pages/app-contratos.html` — 112 líneas
- `pages/app-dashboard.html` — 112 líneas
- `pages/app-empresa.html` — 112 líneas
- `pages/app-equipos.html` — 112 líneas
- `pages/app-faenas.html` — 112 líneas
- `pages/app-integraciones.html` — 112 líneas
- `pages/app-mandantes.html` — 112 líneas
- `pages/app-personal.html` — 112 líneas
- `pages/app-plantillas.html` — 112 líneas
- `pages/app-proyectos.html` — 112 líneas
- `pages/app-reportes.html` — 112 líneas
- `pages/app-requisitos.html` — 112 líneas
- `pages/app-roster.html` — 112 líneas
- `pages/app-sujeto-detalle.html` — 112 líneas
- `pages/mock-alertas.html` — 273 líneas
- `pages/mock-dashboard.html` — 181 líneas
- `pages/mock-docs.html` — 143 líneas
- `pages/mock-equipos.html` — 198 líneas
- `pages/mock-faenas.html` — 92 líneas
- `pages/mock-personal.html` — 198 líneas
- `pages/mock-reportes.html` — 181 líneas
- `partials/app-shell.html` — 80 líneas
- `partials/landing.html` — 3279 líneas
- `partials/login-screen.html` — 40 líneas
- `partials/mocks/mock-alertas.html` — 253 líneas
- `partials/mocks/mock-dashboard.html` — 161 líneas
- `partials/mocks/mock-docs.html` — 123 líneas
- `partials/mocks/mock-equipos.html` — 178 líneas
- `partials/mocks/mock-faenas.html` — 72 líneas
- `partials/mocks/mock-personal.html` — 178 líneas
- `partials/mocks/mock-reportes.html` — 161 líneas
- `partials/modal-toast.html` — 3 líneas
