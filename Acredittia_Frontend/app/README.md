# ACREDITTIA — Aplicación (evidencia de sistema, Fase 2)

Código completo y funcional de la plataforma: API, interfaz web, tareas en segundo plano, scripts de base de datos (carpeta hermana `../Base de datos/`), pruebas y empaquetado Docker. Todo se levanta con un solo comando de Docker Compose.

> **Estado verificado el 28 de noviembre de 2026.** Se construyeron las imágenes, se aplicó el esquema de base de datos (versión 6), se levantaron los seis servicios, se ejecutó una prueba de humo de extremo a extremo (22 de 22 pasos correctos) y la suite de pruebas automáticas (273 de 274 correctas). El detalle, incluido lo que **no** funciona o no está terminado, está en la sección [Qué funciona y qué no](#qué-funciona-y-qué-no).

## 1. Mapa de componentes

| Componente | Carpeta | Tecnología | Qué hace |
|---|---|---|---|
| API (backend) | `backend/app/` | FastAPI 1.1.0, SQLAlchemy 2, Pydantic, PyJWT | 123 rutas bajo `/api/v1`: autenticación, contratos, personal, equipos, documentos, alertas, dashboard, calendario, reportes, integraciones, suscripciones |
| Tareas en segundo plano | `backend/worker/` | Celery 5 + Redis 7 | Revisión de documentos, generación de reportes, vencimientos diarios, reportes programados, purga de temporales |
| Migraciones | `backend/migrate/` | Python + `psql` | Aplica los scripts SQL con bloqueo asesor; corre como tarea aparte y termina |
| Interfaz web (frontend) | `frontend/` | Next.js 14, React 18, Tailwind, TypeScript | Portal de la empresa contratista y paneles de administración |
| Base de datos | `../Base de datos/scripts/` | PostgreSQL 16 | 38 tablas, RLS por empresa, triggers de auditoría (ver su propio README) |
| Pruebas | `pruebas/` | pytest, httpx | 274 casos de API y base de datos + prueba de humo (`pruebas/humo/`) |
| Docker | `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`, `.env.example` | Docker Compose v2 | Entorno local completo (documentado en `DOCKER.md`) |
| Consola interna | `consola-interna/` | FastAPI + Next.js (módulo acoplable) | Consola de operación de ACREDITTIA (usuarios, sistemas, indicadores). **No está montada** en la API principal; ver nota |
| Capturas | `capturas/` | PNG | Pantallas reales del sistema en ejecución |

Nota sobre `consola-interna/`: es un conjunto de routers, modelos y pantallas listo para acoplarse. Hoy las pantallas de Usuarios, Sistemas e Indicadores del portal leen un simulador (`NEXT_PUBLIC_OPS_MOCK=1`), no la consola real. Se incluye por completitud del código fuente.

## 2. Requisitos

- Docker Engine 24 o superior con el plugin Compose v2 (en Windows y macOS basta Docker Desktop).
- 4 GB de RAM libres y unos 3 GB de disco para las imágenes.
- Puertos libres: 3000 (web), 8000 (API), 5432 (PostgreSQL) y 6379 (Redis). Se pueden cambiar en `.env`.

No hace falta instalar Python, Node ni PostgreSQL: todo corre en contenedores.

## 3. Puesta en marcha

Desde esta carpeta (`Aplicación/`):

```bash
cp .env.example .env          # opcional: sin .env se usan valores de desarrollo
docker compose up --build -d
docker compose ps             # esperar a que db, redis y api figuren "healthy"
```

También se incluyen `iniciar.sh` (Linux y macOS) y `iniciar.ps1` (Windows), que hacen los mismos pasos y esperan a que la API responda. *Estos dos scripts se revisaron pero no se ejecutaron de punta a punta en el entorno de verificación (ver sección 7).*

Al terminar:

| Qué | Dirección |
|---|---|
| Aplicación web | http://localhost:3000 |
| API y documentación interactiva (OpenAPI) | http://localhost:8000/docs |
| Estado de la API | http://localhost:8000/health |
| Estado del esquema de base de datos | http://localhost:8000/health/esquema |

**Orden de arranque** (lo garantizan las dependencias de Compose): `db` y `redis` sanos, luego `migrate` aplica el esquema y termina, luego `api`, `worker` y `beat`, y al final `web`.

**Cuentas de desarrollo.** Al arrancar, la API crea (si no existen) una cuenta de administrador y una empresa de demostración con sus cuentas, definidas en `backend/app/seeds.py`. Las claves **no se reproducen en esta documentación**. Son solo para desarrollo local: antes de exponer el sistema fuera del equipo hay que cambiarlas (ver "Pendientes y riesgos").

Detener y limpiar:

```bash
docker compose down        # detiene y conserva los datos (volúmenes)
docker compose down -v     # detiene y borra también la base de datos y los archivos subidos
```

## 4. Prueba rápida de que todo funciona

```bash
# 1. La API responde y el esquema está en la versión esperada
curl -s http://localhost:8000/health
curl -s http://localhost:8000/health/esquema

# 2. Prueba de humo de extremo a extremo (22 pasos) contra la API levantada
pip install httpx
ADMIN_EMAIL=<correo-del-administrador> ADMIN_PASSWORD=<clave> \
  python pruebas/humo/smoke_api.py http://localhost:8000
```

La prueba de humo registra una empresa nueva con datos aleatorios, la aprueba como administrador, inicia sesión, crea un contrato, da de alta un trabajador y un equipo, sube un archivo (con su revisión simulada), consulta el dashboard y las alertas y exporta el personal en CSV. Termina comprobando que sin token no hay acceso. No imprime contraseñas.

La suite completa de pruebas automáticas está en `PRUEBAS.md`.

## 5. Estructura de carpetas

```
Aplicación/
├── README.md                  esta guía
├── DOCKER.md                  Docker en detalle
├── PRUEBAS.md                 estrategia y resultados de pruebas
├── PRODUCTO.md                módulos y pantallas del producto
├── docker-compose.yml         entorno local completo (6 servicios)
├── .env.example               variables de ejemplo, sin secretos
├── iniciar.sh / iniciar.ps1   arranque asistido
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── app/                   API: main, config, models, deps, security, seeds
│   │   ├── routers/           un archivo por módulo de la API
│   │   └── services/          reglas de negocio, almacenamiento, IA, reportes
│   ├── worker/                aplicación Celery y su calendario (beat)
│   ├── migrate/               aplicador de migraciones
│   ├── DESPLIEGUE_AZURE.md    diseño de despliegue en Azure Container Apps
│   └── RUPTURAS.md            diferencias de la API que absorbe el frontend
├── frontend/
│   ├── Dockerfile
│   ├── app/                   páginas (App Router)
│   ├── components/ lib/       componentes y cliente de la API
│   └── public/
├── pruebas/                   suite pytest + humo/smoke_api.py
├── consola-interna/           módulo de operación (no montado)
└── capturas/                  pantallas del sistema en ejecución
```

## 6. Configuración

Todas las variables están en `.env.example`, agrupadas y comentadas. Las más importantes:

| Variable | Valor de ejemplo | Para qué sirve |
|---|---|---|
| `POSTGRES_PASSWORD` | `cambiar-clave-de-postgres` | Clave del propietario de la base de datos (solo la usa `migrate`) |
| `APP_DB_PASSWORD`, `WORKER_DB_PASSWORD` | `cambiar-clave-rol-app`, `cambiar-clave-rol-worker` | Claves de los roles con que se conectan la API y el worker |
| `JWT_SECRET` | `cambiar-secreto-jwt-de-al-menos-32-caracteres` | Firma de las sesiones. Debe cambiarse; con un valor que empiece por `dev-` la API devuelve el token de recuperación en la respuesta (solo para desarrollo) |
| `STORAGE_BACKEND` | `local` | `local` guarda en un volumen; `azure` usa Azure Blob Storage |
| `QUEUE_BACKEND` | `celery` | `celery` usa Redis y el worker; `inproc` ejecuta en el mismo proceso de la API |
| `JWE_BACKEND` | `local` | Cifrado de credenciales de plataformas: llave local o Azure Key Vault |
| `IA_BACKEND` | `simulada` | Revisión de documentos simulada (determinista) o real con la API de Claude |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Dirección de la API que usa el navegador. Se incrusta al construir la imagen web |

## 7. Qué funciona y qué no

Resultados medidos el 28 de noviembre de 2026 en un entorno Linux con Docker.

### Funciona (verificado)

| Verificación | Resultado |
|---|---|
| `docker compose config` | Válido |
| `docker compose build` (backend y frontend) | Construye sin errores |
| Base de datos PostgreSQL 16 | Migración hasta esquema versión 6 aplicada por el servicio `migrate`; 38 tablas, 157 índices, 44 triggers, 61 políticas RLS, 3 roles |
| Verificación estructural `05_verificacion.sql` | Los 13 chequeos devuelven 0 filas (ver `../Base de datos/Evidencia de verificación.md`) |
| API | `/health` y `/health/esquema` correctos; 123 rutas publicadas en OpenAPI |
| Roles de base de datos | La API se conecta como `acredittia_app` y el worker como `acredittia_worker` (RLS activo); sin contexto de empresa la API ve 0 filas, con una empresa solo las suyas |
| Worker y beat | Registran y ejecutan las tareas (la revisión del documento de la prueba de humo terminó con éxito) |
| Interfaz web | Responde HTTP 200; se navegaron y capturaron las pantallas principales (carpeta `capturas/`) |
| Prueba de humo | **22 de 22 pasos correctos** |
| Suite de pruebas | **273 de 274 correctas**, cobertura de líneas del backend 68 % |

### No funciona o no está terminado

| Tema | Situación | Dónde se ve |
|---|---|---|
| 1 prueba falla | `test_el_mismo_rut_en_dos_contratos_es_una_sola_persona` espera poder registrar el mismo RUT en dos contratos de una empresa; la API lo rechaza con `RUT_DUPLICADO`. Hay una decisión de diseño por tomar: o se ajusta la prueba o la regla | `PRUEBAS.md` §6 |
| Conectores externos | SIGA, WorkMate, MetaContratas, Webcontrol, Google Drive y similares son **esqueletos**: responden "conector no implementado". Faltan los contratos de API de cada plataforma | `backend/app/services/integraciones.py` |
| Pantallas solo de interfaz | Chat, Documentos de faena, Carpeta de arranque y Agentes (pestañas del contrato), Control laboral, reglas de correo, asignación de usuarios del contrato y la sección "Operación de la plataforma" del panel admin son **prototipos de frontend** que guardan datos de ejemplo en el navegador (`localStorage`), sin backend | `PRODUCTO.md` §4, `frontend/lib/front-only.ts` |
| Pagos | El modelo de suscripciones y la conciliación por webhook existen, pero **no hay pasarela** (Transbank o Stripe) conectada | `backend/app/routers/suscripcion.py` |
| Correo | No hay envío de correo (ni recuperación de contraseña ni avisos); hay un marcador `TODO` y las variables SMTP quedan vacías | `backend/app/routers/auth.py` |
| Revisión de documentos | Por defecto es **simulada**. El adaptador real (Claude) está escrito pero no se ejercitó aquí porque requiere una clave externa | `backend/app/services/ia.py` |
| Límite de peticiones | No hay *rate limiting* (el plan lo pedía en ACR-105 y ACR-604) | Requisitos no funcionales |
| Firma de tokens | La API firma con HS256 (secreto compartido); el plan de desarrollo decía RS256 | `backend/app/security.py` |
| CI/CD, infraestructura como código, pruebas E2E con navegador, colección Postman, pruebas de carga | No existen en el repositorio | `PRUEBAS.md` §7 |
| Redes de Docker en el entorno de verificación | En el entorno de verificación (un contenedor sin red puente funcional) los servicios se levantaron con un archivo de reemplazo en modo de red del anfitrión. En un Docker normal se usa la red puente estándar de Compose sin cambios | `DOCKER.md` §7 |

## 8. Pendientes y riesgos conocidos

1. **Cuentas semilla.** La API crea cuentas de desarrollo en cada arranque si no existen. En un despliegue real hay que eliminar ese bloque de `seeds.py` o parametrizarlo por variables de entorno, y no mostrar claves en la pantalla de ingreso.
2. **Secretos.** Cambiar `JWT_SECRET` y `POSTGRES_PASSWORD` por valores propios y no versionar `.env`.
3. **Producción.** `DESPLIEGUE_AZURE.md` describe el diseño de despliegue; **no se desplegó** en Azure como parte de esta evidencia.
4. **Prueba fallida.** Resolver la discrepancia de la regla de RUT por contrato.
5. **Cobertura.** El plan fijaba una meta de 80 %; la cobertura medida es 68 %. Los módulos con menor cobertura se listan en `PRUEBAS.md`.

## 9. Documentos relacionados

- `DOCKER.md` — contenedores, volúmenes, redes, comandos y diagnóstico.
- `PRUEBAS.md` — estrategia, casos, cobertura y cómo ejecutar.
- `PRODUCTO.md` — módulos y pantallas con capturas.
- `../Base de datos/README.md` — esquema, scripts, seguridad por empresa.
- `backend/DESPLIEGUE_AZURE.md` y `backend/RUPTURAS.md` — despliegue y diferencias de la API.
