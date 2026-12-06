# ACREDITTIA — Base de datos (evidencia de sistema, Fase 2)

Modelo de datos de la plataforma en **PostgreSQL 16**: 38 tablas, 33 tipos enumerados, 157 índices, 44 triggers, 61 políticas de seguridad por filas (RLS) y 3 roles de conexión. Esta carpeta contiene los scripts que lo crean, la documentación del modelo y la evidencia de que se aplicó y se verificó sobre una base real.

## 1. Contenido

| Archivo o carpeta | Qué contiene |
|---|---|
| `scripts/01_esquema.sql` | Extensiones, 29 tipos enumerados, el dominio `rut_chileno` y las 30 tablas base |
| `scripts/02_indices.sql` | Índices de rendimiento (búsqueda, listados filtrados, vencimientos) |
| `scripts/03_triggers.sql` | `updated_at` automático, bitácora técnica de cambios y derivaciones de estado (EMSIPOR, estado del sujeto) |
| `scripts/04_rls.sql` | Roles `acredittia_owner` y `acredittia_app` y seguridad por filas por empresa |
| `scripts/05_verificacion.sql` | 13 chequeos de integridad (deben devolver 0 filas) y 2 informes de volumen |
| `scripts/06_migracion_v11.sql` | Migración aditiva a la versión 1.1: cargos, plataformas del contrato, credenciales cifradas con historial, requisitos por contrato, instantáneas de cumplimiento, rol del worker. Es idempotente |
| `Diccionario de datos.md` | Campo por campo de las 38 tablas (tipo, nulidad, valor por defecto, claves), generado desde la base real |
| `Diagrama entidad-relación.md` | Diagramas por grupo de tablas con las 72 claves foráneas (Mermaid) |
| `Evidencia de verificación.md` | Resultado real de aplicar los scripts en PostgreSQL 16, de `05_verificacion.sql` y de la prueba de aislamiento entre empresas |

El modelo funcional completo (decisiones, reglas y justificaciones) está además en el documento `Modelo de datos.docx` de `Evidencias de documentación/Documentación técnica/Especificaciones/`.

## 2. Orden de ejecución

```
01_esquema → 02_indices → 03_triggers → 04_rls → 06_migracion_v11 → (05_verificacion)
```

El número de versión del esquema que reconoce la API es **6** (scripts 01 a 04 más 06). `05_verificacion.sql` no cambia nada: se ejecuta después para comprobar.

### Con Docker (camino normal)

El servicio `migrate` de `../Aplicación/docker-compose.yml` aplica los scripts en orden, con un bloqueo asesor para que no corran dos migraciones a la vez, y termina. No hay que hacer nada a mano:

```bash
cd "../Aplicación"
docker compose up --build -d
docker compose exec -T db psql -U postgres -d acredittia < "../Base de datos/scripts/05_verificacion.sql"
```

### A mano, en una base PostgreSQL 16 propia

Requiere las extensiones `citext` y `pg_trgm` (en Azure Database for PostgreSQL hay que habilitarlas antes con el parámetro `azure.extensions`).

```bash
createdb -E UTF8 acredittia
for f in 01_esquema 02_indices 03_triggers 04_rls 06_migracion_v11; do
  psql -v ON_ERROR_STOP=1 -d acredittia -f "scripts/$f.sql"
done
psql -d acredittia -f scripts/05_verificacion.sql
```

El script 06 debe ejecutarse en modo autocommit (con `psql -f`, sin envolverlo en `BEGIN`), porque agrega valores a un tipo enumerado y luego los usa.

## 3. Cómo está organizado el modelo

| Grupo | Tablas |
|---|---|
| Cuentas y autenticación (4) | `companies`, `users`, `refresh_tokens`, `password_reset_tokens` |
| Catálogos globales (7) | `faenas`, `faena_plataformas`, `doc_ejemplos`, `requisito_templates`, `requisitos_terreno`, `proveedores_catalogo`, `planes` |
| Negocio por empresa (6) | `company_faena_plataformas`, `contratos`, `sujetos`, `documentos`, `documento_archivos`, `licencias_internas` |
| Revisión documental y alertas (4) | `ia_reviews`, `ia_hallazgos`, `alertas`, `actividad` |
| Operación (5) | `eventos_calendario`, `reportes`, `reportes_programados`, `integraciones`, `sync_logs` |
| Comercial (3) | `suscripciones`, `facturas`, `notificacion_preferencias` |
| Auditoría (1) | `bitacora_cambios` |
| Ampliación v1.1 (8) | `cargos`, `cargo_requisitos`, `contrato_plataformas`, `plataforma_credenciales`, `plataforma_credencial_versiones`, `contrato_requisitos`, `contrato_plantilla_overrides`, `cumplimiento_snapshots` |

Ideas centrales del diseño:

- **Una empresa es un inquilino.** Todas las tablas de negocio llevan `company_id`.
- **`sujetos` es el trabajador o el equipo** dentro de un contrato (una fila por contrato); la persona o el vehículo se agrupa por RUT o patente.
- **`documentos` instancia los requisitos.** Al crear un contrato, un trabajador o un equipo, el sistema copia las plantillas de `requisito_templates` como filas de `documentos`; cada documento tiene un estado manual (`ok` o `falta`) y un estado calculado según su vencimiento (`ok`, `porvenc`, `venc`, `falta`).
- **Tipos y dominios** (`rut_chileno`, enumerados) dejan las reglas de formato en la base y no solo en la aplicación.

## 4. Seguridad en la base de datos

1. **Seguridad por filas por empresa.** 35 tablas tienen RLS habilitado **y forzado**. La API fija en cada transacción `app.company_id`, `app.is_admin` y `app.user_id`; la política `p_tenant` deja ver solo las filas de esa empresa (o todas si es administrador). Sin contexto, no se ve ninguna fila. La prueba está en `Evidencia de verificación.md`.
2. **Tres roles de conexión.** `acredittia_owner` (dueño de los objetos, sin inicio de sesión; lo usan las migraciones), `acredittia_app` (la API) y `acredittia_worker` (worker y beat). Ambos de conexión son `NOBYPASSRLS`.
3. **Credenciales de plataformas cifradas.** `plataforma_credenciales.credencial_jwe` guarda un JWE (cifrado con llave de Azure Key Vault o una llave local en desarrollo). A `acredittia_app` se le revocó el `SELECT` de esa columna: solo el worker puede leerla. El historial de versiones es de solo inserción.
4. **Tablas de solo inserción.** `actividad`, `bitacora_cambios`, `plataforma_credencial_versiones` y `cumplimiento_snapshots` rechazan `UPDATE` y `DELETE` por trigger.
5. **Coherencia entre empresas por trigger.** Un documento no puede colgar de un sujeto de otra empresa; un sujeto no puede colgar de un contrato de otra empresa.
6. **Bitácora técnica.** Triggers registran los cambios en las tablas críticas (`companies`, `documentos`, `sujetos`, `licencias_internas`, `suscripciones`). El servidor se configura con `log_error_verbosity = terse` para que un error de restricción no vuelque en el log la fila con el secreto cifrado.

### Limitaciones conocidas

- Tres tablas **no tienen RLS**: `companies`, `refresh_tokens` y `password_reset_tokens`. Los tokens se consultan en el inicio de sesión, antes de que exista una empresa en contexto, y se guarda solo su hash. `companies` no tiene un `company_id` propio (su `id` es la empresa); hoy la aislación de esa tabla depende de los filtros de la aplicación. Se recomienda agregar una política basada en `id` en una próxima versión.
- Los scripts 04 y 06 crean los roles `acredittia_app` y `acredittia_worker` con la clave marcador `CAMBIAR_EN_KEY_VAULT`. En producción hay que reemplazarla en el primer despliegue; con Docker Compose lo hace el paso `migrate.roles` a partir de `APP_DB_PASSWORD` y `WORKER_DB_PASSWORD`.
- La plantilla de pruebas automáticas aplica los scripts con dos adaptaciones para su base embebida (ver `../Aplicación/PRUEBAS.md`); los scripts de esta carpeta son los originales y no se modifican.

## 5. Datos iniciales (semillas)

Al arrancar, la API siembra los catálogos si están vacíos: **8 faenas** (Los Pelambres, Centinela, Zaldívar, Antucoya, Candelaria, Caserones, Andina y El Teniente, con sus mandantes y plataformas), **42 plantillas de requisitos** (empresa, personal, equipo y EMSIPOR), **38 documentos de ejemplo**, los requisitos de terreno, la cuenta de administración y una empresa de demostración con sus usuarios. El catálogo de cargos **no se siembra**: se crea desde el panel de administración o a medida que se da de alta personal con un cargo nuevo. Las cifras se contaron en la base real (ver `Evidencia de verificación.md`).
