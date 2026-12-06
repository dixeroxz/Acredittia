# Acredittia Landing

Sitio marketing / demo estatico (Firebase Hosting).

## Estructura

- `public/index.html` — pagina principal
- `public/pitch-deck.html` — pitch deck
- `public/assets/` — imagenes, videos y PDFs organizados por tipo
- `firebase.json` — `public` apunta a la carpeta `public/`

## Desplegar

```bash
cd landing
firebase deploy --only hosting
```

## Desarrollo local

```bash
cd landing
firebase serve
```

O abre `public/index.html` en el navegador (rutas relativas a `assets/`).
