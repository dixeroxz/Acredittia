# Evidencia de verificación de la base de datos

Verificación hecha el 28 de noviembre de 2026 sobre PostgreSQL 16.16 levantado con `docker compose` (imagen `postgres:16`). El esquema lo aplicó el servicio `migrate` con los scripts de la carpeta `scripts/`. Los datos corresponden a una empresa de demostración con **datos sintéticos** y a la empresa de prueba que crea la prueba de humo.

## 1. Esquema aplicado

Salida del servicio `migrate` en un arranque desde cero:

```
INFO Versión de esquema detectada: 0 (esperada 6)
INFO Aplicando scripts desde /schema
INFO Esquema aplicado correctamente: versión 6
Clave de acredittia_app actualizada
Clave de acredittia_worker actualizada
```

`GET /health/esquema` responde `{"status":"ok","schema_version":6}`.

## 2. Inventario medido

| Objeto | Cantidad | Cómo se midió |
|---|---:|---|
| Tablas base del esquema `public` | 38 | `information_schema.tables` |
| Tipos enumerados | 33 | `pg_type` con `typtype = 'e'` |
| Índices | 157 | `pg_indexes` |
| Claves foráneas | 72 | `pg_constraint` con `contype = 'f'` |
| Triggers de usuario | 44 | `pg_trigger` sin los internos |
| Políticas RLS | 61 | `pg_policies` |
| Tablas con RLS habilitado y forzado | 35 | `pg_class.relrowsecurity` y `relforcerowsecurity` |
| Tablas sin RLS | 3 | `companies`, `refresh_tokens`, `password_reset_tokens` |
| Roles de la aplicación | 3 | `acredittia_owner` (sin login), `acredittia_app` y `acredittia_worker` (con login, sin `BYPASSRLS`) |

## 3. Verificación estructural (`05_verificacion.sql`)

Se ejecutó el script completo con `psql`. **Los 13 chequeos devolvieron 0 filas**, que es el resultado esperado:

| N.º | Chequeo | Resultado |
|---:|---|---|
| 1 | Tablas multi-tenant sin RLS habilitado | 0 filas |
| 2 | Claves foráneas sin índice de soporte | 0 filas |
| 3 | Restricciones `NOT VALID` pendientes de validar | 0 filas |
| 4 | Documentos con `estado_calc` inconsistente | 0 filas |
| 5 | Documento con empresa distinta a la de su dueño | 0 filas |
| 6 | Sujeto con empresa distinta a la de su contrato | 0 filas |
| 7 | Conductor sin licencia interna o licencia huérfana | 0 filas |
| 8 | Estado EMSIPOR desincronizado | 0 filas |
| 9 | Duplicados de identidad activos | 0 filas |
| 10 | Archivos sin ruta o revisiones colgadas | 0 filas |
| 11 | Alertas resueltas sin fecha o leídas en el futuro | 0 filas |
| 12 | Más de una suscripción activa por empresa | 0 filas |
| 13 | Índices inválidos o duplicados | 0 filas |

Los chequeos 14 y 15 son informativos (salud física y volúmenes).

## 4. Prueba de aislamiento entre empresas

Consulta hecha con el rol de la API (`acredittia_app`, sin privilegio de saltarse RLS) sobre la tabla `contratos`, que tiene 4 contratos en total (3 de la empresa de demostración y 1 de la empresa de la prueba de humo):

```
sin contexto: contratos visibles = 0
con empresa DEMO SpA: contratos visibles = 3
con otra empresa: contratos visibles = 0
como administrador: contratos visibles = 4
acredittia_app lee credencial_jwe: NO
acredittia_worker lee credencial_jwe: SI
```

Lectura: sin empresa en contexto no se ve nada; con una empresa solo se ven sus contratos; el administrador ve todos; y solo el rol del worker puede leer el secreto cifrado de las credenciales.

## 5. Volúmenes de la base de demostración

| Tabla | Filas |
|---|---:|
| `faenas` | 8 |
| `faena_plataformas` | 17 |
| `requisito_templates` | 42 |
| `doc_ejemplos` | 38 |
| `cargos` | 6 (creados por las altas de personal de demostración) |
| `companies` | 2 |
| `contratos` | 4 |
| `sujetos` | 17 |
| `documentos` | 270 |

Las filas de empresas, contratos, sujetos y documentos son datos de demostración sintéticos. Los catálogos de faenas, plantillas y ejemplos son los que siembra la propia aplicación.

## 6. Cómo repetir esta verificación

```bash
cd "../Aplicación"
docker compose up --build -d
docker compose exec -T db psql -U postgres -d acredittia < "../Base de datos/scripts/05_verificacion.sql"
docker compose exec db psql -U postgres -d acredittia -c "\dt"
```
