# Docker — ACREDITTIA

Esta guía describe cómo se empaqueta y se ejecuta ACREDITTIA con contenedores: qué hace cada archivo, cómo se levanta el entorno, cómo se configura y cómo se diagnostican los problemas más comunes. Todo lo que aquí se afirma como verificado se comprobó el 28 de noviembre de 2026 (ver sección 7).

## 1. Archivos de Docker del proyecto

| Archivo | Ubicación | Función |
|---|---|---|
| `docker-compose.yml` | `Aplicación/` | Define los seis servicios, sus dependencias, volúmenes y puertos |
| `.env.example` | `Aplicación/` | Variables de ejemplo, sin secretos. Se copia a `.env` |
| `Dockerfile` (backend) | `Aplicación/backend/` | Imagen única de Python para API, worker, beat y migración |
| `Dockerfile` (frontend) | `Aplicación/frontend/` | Imagen de Next.js en tres etapas |
| `.dockerignore` | `backend/` y `frontend/` | Deja fuera caches, `node_modules`, pruebas y archivos locales del contexto de construcción |
| `.gitignore` | `Aplicación/` | Evita versionar `.env`, volúmenes y caches |

## 2. Servicios

```
                      ┌────────────┐
   navegador ───────▶ │    web     │ :3000   Next.js (standalone)
        │             └────────────┘
        │             ┌────────────┐      ┌────────────┐
        └───────────▶ │    api     │ ───▶ │     db     │ :5432  PostgreSQL 16
                      │  FastAPI   │      └────────────┘
                      │   :8000    │ ───▶ ┌────────────┐
                      └────────────┘      │   redis    │ :6379  Redis 7
                            ▲             └────────────┘
          ┌─────────────┐   │                   ▲
          │   migrate   │───┘ (aplica el esquema y termina)
          └─────────────┘                       │
          ┌─────────────┐  ┌────────────┐       │
          │   worker    │  │    beat    │ ──────┘  Celery: tareas y agenda
          └─────────────┘  └────────────┘
```

| Servicio | Imagen | Comando | Puerto | Notas |
|---|---|---|---|---|
| `db` | `postgres:16` | `postgres -c log_error_verbosity=terse` | 127.0.0.1:5432 | Volumen `pgdata`. El modo `terse` evita que un error de restricción vuelque en el log la fila con el secreto cifrado de una credencial |
| `redis` | `redis:7-alpine` | `redis-server --save "" --appendonly no` | 127.0.0.1:6379 | Solo cola de trabajos; sin persistencia a propósito |
| `migrate` | `acredittia-backend:local` | `python -m migrate.run` y luego `python -m migrate.roles` | — | Aplica los scripts de `/schema`, fija las claves de los roles de la API y del worker y termina. No se reinicia. Es el único servicio que se conecta como propietario |
| `api` | `acredittia-backend:local` | `uvicorn app.main:app` | 8000 | Se conecta a la base como `acredittia_app` (sin privilegio de saltarse RLS ni de leer el secreto cifrado). Volúmenes `uploads` y `keys`. Healthcheck: `GET /health` |
| `worker` | `acredittia-backend:local` | `celery -A worker.celery_app worker --concurrency=2` | — | Revisión de documentos, reportes y tareas. Se conecta como `acredittia_worker` (`WORKER_DATABASE_URL`) |
| `beat` | `acredittia-backend:local` | `celery -A worker.celery_app beat` | — | Agenda: vencimientos 00:30, reportes programados cada hora, purga de temporales 04:00 |
| `web` | `acredittia-frontend:local` | `node server.js` | 3000 | La dirección de la API se incrusta al construir |

**Orden de arranque.** `api`, `worker` y `beat` esperan a `redis` sano; `api` y `worker` además esperan a que `migrate` termine con éxito (`service_completed_successfully`); `migrate` espera a que `db` esté sana. `web` espera a `api`. Así la API nunca arranca sobre un esquema a medias.

**Tres roles de base de datos, como en producción.** `migrate` usa el propietario; `api` usa `acredittia_app`; `worker` y `beat` usan `acredittia_worker`. Esto mantiene activa la seguridad por filas (RLS) también en el entorno local: si la API se conectara como superusuario, PostgreSQL ignoraría RLS. Las claves de los dos roles las fija `migrate` desde `APP_DB_PASSWORD` y `WORKER_DB_PASSWORD`.

**Una sola imagen de backend.** `api`, `worker`, `beat` y `migrate` usan la misma imagen y solo cambia el `command`. Con esto no puede haber un worker con una versión del código distinta a la de la API. En Azure Container Apps la idea es la misma (ver `backend/DESPLIEGUE_AZURE.md`).

## 3. Dockerfile del backend

- Base `python:3.12-slim` más `curl` (lo usa el healthcheck).
- Instala `requirements.txt` antes de copiar el código para aprovechar la caché de capas.
- Copia solo `app/`, `worker/` y `migrate/`: las pruebas y los scripts SQL **no** viajan en la imagen. Los scripts SQL se montan como volumen de solo lectura en `/schema`.
- Corre como usuario sin privilegios (`acredittia`, uid 10001). Los directorios `/data/uploads` y `/data/keys` son de ese usuario y se montan como volumen.
- `HEALTHCHECK` consulta `http://localhost:8000/health`. Como `worker` y `beat` heredan la imagen, el `docker-compose.yml` desactiva allí ese healthcheck (no tienen servidor HTTP).
- Tamaño medido de la imagen: 335 MB.

## 4. Dockerfile del frontend

Tres etapas: `deps` (`npm ci` con el `package-lock.json`), `build` (`npm run build`) y la imagen final, que usa la salida `standalone` de Next.js y corre como el usuario `node`. Tamaño medido: 163 MB.

Las variables `NEXT_PUBLIC_*` se incrustan en el JavaScript del navegador **al construir**. Si cambia `NEXT_PUBLIC_API_URL` hay que reconstruir: `docker compose build web`.

## 5. Variables de entorno

`.env.example` lista todas las variables que lee el backend (las mismas de `backend/app/config.py`) más los puertos de Compose. Compose lee `.env` solo para interpolar `${VARIABLE}`; cada variable tiene un valor por defecto de desarrollo, de modo que `docker compose up --build` funciona incluso sin `.env`.

Reglas:

1. `.env.example` **no contiene secretos**. Los valores `cambiar-...` son marcadores.
2. El archivo `.env` real no se versiona (está en `.gitignore`).
3. Para un uso fuera del equipo local hay que cambiar como mínimo `POSTGRES_PASSWORD`, `APP_DB_PASSWORD`, `WORKER_DB_PASSWORD` y `JWT_SECRET`.
4. Las claves de servicios externos (`ANTHROPIC_API_KEY`, `SMTP_PASSWORD`, `WHATSAPP_TOKEN`, `PAGOS_WEBHOOK_SECRET`, `AZURE_BLOB_CONN`) quedan vacías por defecto y deben venir del entorno o de un gestor de secretos, nunca del repositorio.

## 6. Comandos útiles

```bash
# Levantar todo (construye si hace falta) en segundo plano
docker compose up --build -d

# Estado y salud de los servicios
docker compose ps

# Logs de un servicio, en vivo
docker compose logs -f api
docker compose logs -f worker

# Validar el archivo y ver la configuración ya resuelta
docker compose config

# Reconstruir una sola imagen
docker compose build api
docker compose build web          # necesario si cambia NEXT_PUBLIC_API_URL

# Aplicar lo pendiente del esquema, o solo informar la versión sin cambios
docker compose run --rm migrate
docker compose run --rm migrate python -m migrate.run --verificar

# Consola de PostgreSQL
docker compose exec db psql -U postgres -d acredittia

# Verificación estructural de la base (los 13 chequeos deben devolver 0 filas)
docker compose exec -T db psql -U postgres -d acredittia < "../Base de datos/scripts/05_verificacion.sql"

# Ejecutar la suite de pruebas dentro de la imagen del backend no es el camino
# soportado: se corre en el equipo con pytest (ver PRUEBAS.md)

# Detener
docker compose down            # conserva los datos
docker compose down -v         # borra también base de datos, archivos subidos y llaves
```

Si cambió la contraseña de PostgreSQL en `.env` después del primer arranque, la base ya existente sigue con la anterior: hay que borrar el volumen (`docker compose down -v`) o cambiarla dentro de PostgreSQL.

## 7. Verificación realizada

Entorno: Linux, Docker Engine con Compose v2, 28 de noviembre de 2026.

| Paso | Comando | Resultado |
|---|---|---|
| Validar el archivo | `docker compose config` | Válido |
| Construir imágenes | `docker compose build` | `acredittia-backend:local` (335 MB) y `acredittia-frontend:local` (163 MB) construidas sin errores |
| Levantar | `docker compose up -d` | `db` y `redis` sanos; `migrate` terminó con éxito; `api` sana; `worker`, `beat` y `web` en ejecución |
| Esquema | `GET /health/esquema` | Versión 6, la esperada |
| Roles de conexión | `pg_stat_activity` | La API conecta como `acredittia_app` y el worker como `acredittia_worker` |
| Aislamiento | consulta con el rol de la API | Sin contexto 0 contratos visibles; con una empresa solo los suyos (ver `../Base de datos/Evidencia de verificación.md`) |
| Base de datos | consulta a `information_schema` y catálogos | 38 tablas, 157 índices, 44 triggers, 61 políticas RLS |
| Verificación SQL | `05_verificacion.sql` | Los 13 chequeos devuelven 0 filas |
| Web | `GET http://localhost:3000` | HTTP 200 |
| Prueba de humo | `pruebas/humo/smoke_api.py` | 22 de 22 pasos correctos |

**Limitación del entorno de verificación.** En el entorno donde se verificó, los contenedores no podían comunicarse entre sí por la red puente de Docker (las consultas DNS entre servicios funcionaban, pero las conexiones TCP expiraban), de modo que `migrate` se quedaba esperando a la base de datos. Para poder verificar se usó un archivo de reemplazo temporal que pone los servicios en la red del anfitrión (`network_mode: host`) y apunta las conexiones a `127.0.0.1` (con los mismos roles y claves de desarrollo). **Ese archivo no forma parte de la entrega**: el `docker-compose.yml` entregado usa la red puente estándar, que es la que funciona en Docker Desktop y en cualquier servidor Linux normal. La prueba con la red puente estándar queda para ejecutarse en el equipo del estudiante.

> [COMPLETAR] Anotar aquí el resultado de `docker compose up --build` en el equipo del grupo (sistema operativo, versión de Docker, duración del arranque), para dejar constancia de la prueba con red puente estándar.

## 8. Diagnóstico de problemas frecuentes

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| `migrate` termina con error de conexión | La base aún no estaba lista o la clave cambió | `docker compose logs migrate`; si cambió la clave, `docker compose down -v` |
| `api` se detiene al arrancar con un error de versión de esquema | La base no está en la versión que espera la API (`SCHEMA_VERSION_ESPERADA`) | `docker compose run --rm migrate python -m migrate.run --verificar`; luego `docker compose run --rm migrate` |
| La web carga pero no inicia sesión | `NEXT_PUBLIC_API_URL` apunta a otra dirección | Corregirla en `.env` y `docker compose build web` |
| Error de CORS en el navegador | `CORS_ORIGINS` no incluye el origen de la web | Ajustar `CORS_ORIGINS` y reiniciar `api` |
| "port is already allocated" | Puerto en uso en el equipo | Cambiar `WEB_PORT`, `API_PORT`, `DB_PORT` o `REDIS_PORT` en `.env` |
| La ruta `../Base de datos/scripts` no existe | Se ejecuta fuera de la estructura de carpetas | Definir `SCHEMA_HOST_DIR` con la ruta de los scripts |
| Los documentos subidos quedan "en revisión" | El worker no está corriendo | `docker compose ps worker`; `docker compose logs worker` |

## 9. Hacia producción (no ejecutado)

El diseño de despliegue está en `backend/DESPLIEGUE_AZURE.md`: Azure Container Apps (la imagen del backend para API, worker, beat y un Job de migración con `--parallelism 1`), Azure Database for PostgreSQL, Azure Blob Storage con identidad administrada, Azure Key Vault y Azure Cache for Redis. **No se desplegó en Azure como parte de esta evidencia.** El flujo de integración continua con GitHub Actions que describe el plan de desarrollo tampoco tiene archivos de configuración en el repositorio.
