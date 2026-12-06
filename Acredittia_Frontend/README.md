# Acredittia

Monorepo del sistema de acreditacion de contratistas.

## Estructura

```
Acredittia/
├── app/              # Producto: FastAPI (backend) + Next.js (frontend)
├── landing/          # Sitio marketing / demo (Firebase Hosting)
├── admin/            # Consola interna de administracion
├── modelo_datos/     # Scripts SQL del producto
├── docs/             # Especificaciones, pitch, postulaciones
└── _archive/         # Versiones antiguas y carpetas legacy
```

## Arranque rapido

### Producto (app)
```bash
cd app
docker compose up --build
```
- Web: http://localhost:3000
- API: http://localhost:8000/docs

### Landing
```bash
cd landing
firebase serve
```
o abrir `landing/public/index.html`.

## Notas

- La landing canonica es `landing/public/index.html` (basada en la version mas completa).
- Assets de la landing viven en `landing/public/assets/{brand,platforms,faenas,...}`.
- Duplicados y carpetas `ACREDITTIA ACTUALIZADO` / `OFICIAL` estan en `_archive/legacy-folders/`.
