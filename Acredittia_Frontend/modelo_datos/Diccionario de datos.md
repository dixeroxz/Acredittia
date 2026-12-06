# Diccionario de datos

Diccionario campo por campo de las **38 tablas** del esquema `public` de PostgreSQL 16, generado el 28 de noviembre de 2026 consultando `information_schema` sobre la base levantada con `docker compose` y los scripts 01, 02, 03, 04 y 06 de `scripts/` (sin editar nada a mano). Las tablas se agrupan igual que en el resto de la documentación.

Convenciones: **PK** clave primaria, **UQ** valor único, **FK → tabla.campo** clave foránea. “Nulo” indica si el campo admite `NULL`. Los tipos `enum` se muestran con el nombre del tipo de PostgreSQL.

| Grupo | Tablas | Script |
|---|---:|---|
| Cuentas y autenticación | 4 | `01_esquema.sql` |
| Catálogos globales | 7 | `01_esquema.sql` |
| Negocio por empresa | 6 | `01_esquema.sql` |
| Revisión documental y alertas | 4 | `01_esquema.sql` |
| Operación | 5 | `01_esquema.sql` |
| Comercial | 3 | `01_esquema.sql` |
| Auditoría | 1 | `01_esquema.sql` |
| Ampliación v1.1 | 8 | `06_migracion_v11.sql` |

## Cuentas y autenticación

Creadas en `01_esquema.sql`.

### companies

Empresa contratista (tenant). Su estado de aprobación controla el acceso.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `nombre` | text | no |  |  |  |
| `rut` | text | no |  | UQ |  |
| `email` | citext | no |  |  |  |
| `status` | account_status | no | `'pending'::account_status` |  |  |
| `approved_by` | uuid | sí |  | FK → users.id |  |
| `approved_at` | timestamp with time zone | sí |  |  |  |
| `rejection_reason` | text | sí |  |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |
| `es_demo` | boolean | no | `false` |  |  |

### users

Usuarios del portal con rol admin, company o contract_admin.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `email` | citext | no |  | UQ |  |
| `password_hash` | text | no |  |  |  |
| `role` | user_role | no | `'company'::user_role` |  |  |
| `company_id` | uuid | sí |  | FK → companies.id |  |
| `status` | account_status | no | `'pending'::account_status` |  |  |
| `last_login_at` | timestamp with time zone | sí |  |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |
| `contrato_id` | uuid | sí |  | FK → contratos.id |  |
| `nombre` | text | sí |  |  |  |
| `activo` | boolean | no | `true` |  |  |

### refresh_tokens

Tokens de refresco rotativos; se guarda el hash, no el token.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `user_id` | uuid | no |  | FK → users.id |  |
| `token_hash` | text | no |  | UQ |  |
| `expires_at` | timestamp with time zone | no |  |  |  |
| `revoked_at` | timestamp with time zone | sí |  |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |

### password_reset_tokens

Tokens de un solo uso para restablecer la contraseña.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `user_id` | uuid | no |  | FK → users.id |  |
| `token_hash` | text | no |  | UQ |  |
| `expires_at` | timestamp with time zone | no |  |  |  |
| `used_at` | timestamp with time zone | sí |  |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |

## Catálogos globales

Creadas en `01_esquema.sql`.

### faenas

Catálogo de faenas con mandante, grupo, región y coordenadas.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `nombre` | text | no |  | UQ |  |
| `mandante` | text | no |  |  |  |
| `grupo` | text | sí |  |  |  |
| `region` | text | sí |  |  |  |
| `sector` | text | no | `'mineria'::text` |  |  |
| `activa` | boolean | no | `true` |  |  |
| `logo_url` | text | sí |  |  |  |
| `color` | text | sí |  |  |  |
| `lat` | numeric | sí |  |  |  |
| `lng` | numeric | sí |  |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

### faena_plataformas

Plataformas de acreditación que exige cada faena (SIGA, INTELICONTROL, etc.).

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `faena_id` | uuid | no |  | UQ, FK → faenas.id |  |
| `nombre` | text | no |  | UQ |  |
| `descripcion` | text | sí |  |  |  |
| `url` | text | sí |  |  |  |
| `nota` | text | sí |  |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |
| `orden` | smallint | no | `0` |  |  |

### doc_ejemplos

Biblioteca de documentos de ejemplo con sus campos clave.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `clave` | text | no |  | PK |  |
| `nombre` | text | no |  |  |  |
| `referencia` | text | sí |  |  |  |
| `campos_clave` | jsonb | no | `'[]'::jsonb` |  |  |
| `notas` | jsonb | no | `'[]'::jsonb` |  |  |
| `tip` | text | sí |  |  |  |
| `pdf_url` | text | sí |  |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

### requisito_templates

Plantillas de requisitos por ámbito (empresa, personal, equipo, EMSIPOR), con vigencia.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `ambito` | req_ambito | no |  |  |  |
| `titulo` | text | no |  |  |  |
| `codigo` | text | sí |  | UQ |  |
| `tipo` | req_tipo | sí |  |  |  |
| `obligatorio` | boolean | no | `true` |  |  |
| `ejemplo_clave` | text | sí |  | FK → doc_ejemplos.clave |  |
| `faena_id` | uuid | sí |  | FK → faenas.id |  |
| `vigencia_meses` | smallint | sí |  |  |  |
| `plataforma` | text | sí |  |  |  |
| `aplica_a` | text | sí |  |  |  |
| `activo` | boolean | no | `true` |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

### requisitos_terreno

Requisitos de terreno por faena.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `ambito` | text | no |  |  |  |
| `titulo` | text | no |  |  |  |
| `descripcion` | text | sí |  |  |  |
| `nivel` | terreno_nivel | no |  |  |  |
| `icono` | text | sí |  |  |  |
| `referencia` | text | sí |  |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

### proveedores_catalogo

Laboratorios, talleres y proveedores GPS reconocidos.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `categoria` | text | no |  | UQ |  |
| `nombre` | text | no |  | UQ |  |
| `localidad` | text | sí |  |  |  |
| `certificacion` | text | sí |  |  |  |
| `faena_id` | uuid | sí |  | UQ, FK → faenas.id |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

### planes

Planes comerciales disponibles para la suscripción.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `nombre` | text | no |  | UQ |  |
| `precio` | numeric | no |  |  |  |
| `moneda` | text | no | `'UF'::text` |  |  |
| `periodo` | text | no | `'mensual'::text` |  |  |
| `limites` | jsonb | no | `'{}'::jsonb` |  |  |
| `activo` | boolean | no | `true` |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

## Negocio por empresa

Creadas en `01_esquema.sql`.

### company_faena_plataformas

Estado de acceso de la empresa a cada plataforma de una faena.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `company_id` | uuid | no |  | UQ, FK → companies.id |  |
| `faena_plataforma_id` | uuid | no |  | UQ, FK → faena_plataformas.id |  |
| `estado` | plataforma_estado | no | `'sin_acceso'::plataforma_estado` |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |
| `nota` | text | sí |  |  |  |
| `solicitado_at` | timestamp with time zone | sí |  |  |  |
| `habilitado_at` | timestamp with time zone | sí |  |  |  |

### contratos

Contrato de la empresa en una faena; raíz del checklist.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `company_id` | uuid | no |  | UQ, FK → companies.id |  |
| `faena_id` | uuid | no |  | FK → faenas.id |  |
| `nombre` | text | no |  |  |  |
| `codigo` | text | sí |  | UQ |  |
| `fecha_inicio` | date | sí |  |  |  |
| `fecha_termino` | date | sí |  |  |  |
| `renovacion_automatica` | boolean | no | `false` |  |  |
| `estado` | contrato_estado | no | `'vigente'::contrato_estado` |  |  |
| `origen_ia_review_id` | uuid | sí |  | FK → ia_reviews.id |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

### sujetos

Trabajadores y equipos de un contrato (una fila por contrato).

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `company_id` | uuid | no |  | FK → companies.id |  |
| `contrato_id` | uuid | no |  | FK → contratos.id |  |
| `tipo` | subject_type | no |  |  |  |
| `estado` | subject_status | no | `'proc'::subject_status` |  |  |
| `nombre` | text | no |  |  |  |
| `rut` | text | sí |  |  |  |
| `cargo` | text | sí |  |  |  |
| `es_conductor` | boolean | no | `false` |  |  |
| `patente` | text | sí |  |  |  |
| `tipo_equipo` | text | sí |  |  |  |
| `marca` | text | sí |  |  |  |
| `modelo` | text | sí |  |  |  |
| `anio` | smallint | sí |  |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |
| `cargo_id` | uuid | sí |  | FK → cargos.id |  |

### documentos

Instancia de un requisito para una empresa, un trabajador o un equipo, con su estado y vencimiento.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `company_id` | uuid | no |  | FK → companies.id |  |
| `template_id` | uuid | sí |  | FK → requisito_templates.id |  |
| `sujeto_id` | uuid | sí |  | FK → sujetos.id |  |
| `contrato_id` | uuid | sí |  | FK → contratos.id |  |
| `titulo` | text | no |  |  |  |
| `obligatorio` | boolean | no | `true` |  |  |
| `estado` | doc_estado | no | `'falta'::doc_estado` |  |  |
| `vence` | date | sí |  |  |  |
| `estado_calc` | doc_estado_calc | no | `'falta'::doc_estado_calc` |  |  |
| `es_emsipor` | boolean | no | `false` |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

### documento_archivos

Archivos subidos a un documento (ruta del blob, tamaño, quién lo subió).

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `company_id` | uuid | no |  | FK → companies.id |  |
| `documento_id` | uuid | no |  | FK → documentos.id |  |
| `filename` | text | no |  |  |  |
| `blob_path` | text | no |  | UQ |  |
| `content_type` | text | sí |  |  |  |
| `size_bytes` | bigint | sí |  |  |  |
| `uploaded_by` | uuid | sí |  | FK → users.id |  |
| `ia_review_id` | uuid | sí |  | FK → ia_reviews.id |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |

### licencias_internas

Expediente EMSIPOR y licencia interna del conductor.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `company_id` | uuid | no |  | FK → companies.id |  |
| `sujeto_id` | uuid | no |  | UQ, FK → sujetos.id |  |
| `numero` | text | sí |  |  |  |
| `estado` | lim_estado | no | `'pendiente'::lim_estado` |  |  |
| `vence` | date | sí |  |  |  |
| `emsipor_estado` | emsipor_estado | no | `'pendiente'::emsipor_estado` |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

## Revisión documental y alertas

Creadas en `01_esquema.sql`.

### ia_reviews

Cada revisión de documento o contrato: estado del trabajo, resultado y confianza.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `company_id` | uuid | no |  | FK → companies.id |  |
| `archivo_id` | uuid | sí |  | FK → documento_archivos.id |  |
| `context` | ia_context | no |  |  |  |
| `status` | job_status | no | `'queued'::job_status` |  |  |
| `resultado` | ia_resultado | sí |  |  |  |
| `confianza` | numeric | sí |  |  |  |
| `campos_extraidos` | jsonb | no | `'{}'::jsonb` |  |  |
| `error` | text | sí |  |  |  |
| `started_at` | timestamp with time zone | sí |  |  |  |
| `finished_at` | timestamp with time zone | sí |  |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |

### ia_hallazgos

Hallazgos de una revisión, clasificados como error, advertencia o información.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `review_id` | uuid | no |  | FK → ia_reviews.id |  |
| `tipo` | hallazgo_tipo | no |  |  |  |
| `codigo` | text | no |  |  |  |
| `mensaje` | text | no |  |  |  |
| `campo` | text | sí |  |  |  |
| `valor_detectado` | text | sí |  |  |  |
| `valor_esperado` | text | sí |  |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |

### alertas

Alertas por vencimiento, revisión o sistema, con severidad y estado.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `company_id` | uuid | no |  | FK → companies.id |  |
| `severidad` | alerta_severidad | no |  |  |  |
| `estado` | alerta_estado | no | `'nueva'::alerta_estado` |  |  |
| `origen` | alerta_origen | no |  |  |  |
| `titulo` | text | no |  |  |  |
| `descripcion` | text | sí |  |  |  |
| `plataforma` | text | sí |  |  |  |
| `documento_id` | uuid | sí |  | FK → documentos.id |  |
| `sujeto_id` | uuid | sí |  | FK → sujetos.id |  |
| `contrato_id` | uuid | sí |  | FK → contratos.id |  |
| `leida_at` | timestamp with time zone | sí |  |  |  |
| `resuelta_at` | timestamp with time zone | sí |  |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

### actividad

Historial de actividad de negocio; solo admite inserción.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | bigint | no |  | PK |  |
| `company_id` | uuid | no |  | FK → companies.id |  |
| `user_id` | uuid | sí |  | FK → users.id |  |
| `tipo` | actividad_tipo | no |  |  |  |
| `modulo` | text | no |  |  |  |
| `descripcion` | text | no |  |  |  |
| `entidad_tipo` | text | sí |  |  |  |
| `entidad_id` | uuid | sí |  |  |  |
| `plataforma` | text | sí |  |  |  |
| `metadata` | jsonb | no | `'{}'::jsonb` |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |

## Operación

Creadas en `01_esquema.sql`.

### eventos_calendario

Eventos manuales del calendario (los vencimientos se proyectan aparte).

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `company_id` | uuid | no |  | FK → companies.id |  |
| `titulo` | text | no |  |  |  |
| `categoria` | evento_categoria | no | `'otro'::evento_categoria` |  |  |
| `fecha` | date | no |  |  |  |
| `descripcion` | text | sí |  |  |  |
| `documento_id` | uuid | sí |  | FK → documentos.id |  |
| `completado` | boolean | no | `false` |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

### reportes

Reportes generados y su archivo.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `company_id` | uuid | no |  | FK → companies.id |  |
| `nombre` | text | no |  |  |  |
| `tipo` | reporte_tipo | no |  |  |  |
| `formato` | reporte_formato | no |  |  |  |
| `status` | job_status | no | `'queued'::job_status` |  |  |
| `params` | jsonb | no | `'{}'::jsonb` |  |  |
| `blob_path` | text | sí |  |  |  |
| `generado_por` | uuid | sí |  | FK → users.id |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

### reportes_programados

Reportes con expresión cron y destinatario.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `company_id` | uuid | no |  | FK → companies.id |  |
| `nombre` | text | no |  |  |  |
| `tipo` | reporte_tipo | no |  |  |  |
| `formato` | reporte_formato | no |  |  |  |
| `params` | jsonb | no | `'{}'::jsonb` |  |  |
| `cron_expr` | text | no |  |  |  |
| `activo` | boolean | no | `true` |  |  |
| `ultimo_run_at` | timestamp with time zone | sí |  |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

### integraciones

Conectores configurados por empresa (SIGA, Workmate, WhatsApp, etc.).

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `company_id` | uuid | no |  | UQ, FK → companies.id |  |
| `tipo` | integracion_tipo | no |  | UQ |  |
| `estado` | integracion_estado | no | `'desconectada'::integracion_estado` |  |  |
| `credenciales_ref` | text | sí |  |  |  |
| `config` | jsonb | no | `'{}'::jsonb` |  |  |
| `ultima_sync_at` | timestamp with time zone | sí |  |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

### sync_logs

Bitácora de cada sincronización de un conector.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | bigint | no |  | PK |  |
| `integracion_id` | uuid | no |  | FK → integraciones.id |  |
| `company_id` | uuid | no |  | FK → companies.id |  |
| `status` | sync_status | no |  |  |  |
| `mensaje` | text | sí |  |  |  |
| `registros_procesados` | integer | no | `0` |  |  |
| `started_at` | timestamp with time zone | no | `now()` |  |  |
| `finished_at` | timestamp with time zone | sí |  |  |  |

## Comercial

Creadas en `01_esquema.sql`.

### suscripciones

Suscripción de la empresa a un plan, con su ciclo de estados.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `company_id` | uuid | no |  | UQ, FK → companies.id |  |
| `plan_id` | uuid | no |  | FK → planes.id |  |
| `estado` | suscripcion_estado | no | `'trial'::suscripcion_estado` |  |  |
| `trial_hasta` | date | sí |  |  |  |
| `periodo_actual_desde` | date | sí |  |  |  |
| `periodo_actual_hasta` | date | sí |  |  |  |
| `medio_pago_ref` | text | sí |  |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

### facturas

Facturas de la suscripción.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `suscripcion_id` | uuid | no |  | FK → suscripciones.id |  |
| `company_id` | uuid | no |  | FK → companies.id |  |
| `folio` | text | sí |  | UQ |  |
| `monto` | numeric | no |  |  |  |
| `moneda` | text | no | `'CLP'::text` |  |  |
| `estado` | factura_estado | no | `'pendiente'::factura_estado` |  |  |
| `gateway_ref` | text | sí |  |  |  |
| `emitida_at` | timestamp with time zone | no | `now()` |  |  |
| `pagada_at` | timestamp with time zone | sí |  |  |  |
| `pdf_blob_path` | text | sí |  |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

### notificacion_preferencias

Preferencias de notificación por canal y tipo de evento.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `company_id` | uuid | no |  | UQ, FK → companies.id |  |
| `user_id` | uuid | sí |  | UQ, FK → users.id |  |
| `evento` | text | no |  | UQ |  |
| `canal_email` | boolean | no | `true` |  |  |
| `canal_whatsapp` | boolean | no | `false` |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

## Auditoría

Creadas en `01_esquema.sql`.

### bitacora_cambios

Auditoría técnica por triggers sobre tablas críticas; solo admite inserción.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | bigint | no |  | PK |  |
| `tabla` | text | no |  |  |  |
| `registro_id` | uuid | no |  |  |  |
| `company_id` | uuid | sí |  |  |  |
| `operacion` | text | no |  |  |  |
| `campos` | jsonb | no |  |  |  |
| `usuario_bd` | text | no | `CURRENT_USER` |  |  |
| `app_user` | text | sí |  |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |

## Ampliación v1.1

Creadas en `06_migracion_v11.sql`.

### cargos

Catálogo de cargos; sin empresa es el catálogo base de Acredittia.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `company_id` | uuid | sí |  | UQ, FK → companies.id |  |
| `nombre` | text | no |  |  |  |
| `nombre_normalizado` | text | no |  | UQ |  |
| `categoria` | cargo_categoria | no | `'otro'::cargo_categoria` |  |  |
| `requiere_emsipor` | boolean | no | `false` |  |  |
| `activo` | boolean | no | `true` |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

### cargo_requisitos

Documentos que exige cada cargo.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `cargo_id` | uuid | no |  | UQ, FK → cargos.id |  |
| `requisito_template_id` | uuid | no |  | UQ, FK → requisito_templates.id |  |
| `obligatorio` | boolean | no | `true` |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |

### contrato_plataformas

Plataformas del contrato (heredadas de la faena o agregadas a mano).

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `company_id` | uuid | no |  | FK → companies.id |  |
| `contrato_id` | uuid | no |  | UQ, FK → contratos.id |  |
| `faena_plataforma_id` | uuid | sí |  | FK → faena_plataformas.id |  |
| `nombre` | text | no |  | UQ |  |
| `descripcion` | text | sí |  |  |  |
| `url` | text | sí |  |  |  |
| `color` | text | sí |  |  |  |
| `estado` | plataforma_estado | no | `'sin_acceso'::plataforma_estado` |  |  |
| `nota` | text | sí |  |  |  |
| `orden` | smallint | no | `0` |  |  |
| `es_custom` | boolean | no | `true` |  |  |
| `solicitado_at` | timestamp with time zone | sí |  |  |  |
| `habilitado_at` | timestamp with time zone | sí |  |  |  |
| `ultima_sync_at` | timestamp with time zone | sí |  |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

### plataforma_credenciales

Cuentas de plataforma del mandante; el secreto se guarda cifrado (JWE).

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `company_id` | uuid | no |  | FK → companies.id |  |
| `contrato_plataforma_id` | uuid | no |  | UQ, FK → contrato_plataformas.id |  |
| `nombre` | text | no |  |  |  |
| `usuario` | text | no |  | UQ |  |
| `credencial_jwe` | text | no |  |  | JWE compact. SELECT revocado para acredittia_app; solo acredittia_worker puede leerlo. |
| `kid` | text | no |  |  |  |
| `version` | integer | no | `1` |  |  |
| `estado` | credencial_estado | no | `'activa'::credencial_estado` |  |  |
| `expira_at` | timestamp with time zone | no |  |  |  |
| `rotada_at` | timestamp with time zone | no | `now()` |  |  |
| `last_used_at` | timestamp with time zone | sí |  |  |  |
| `created_by` | uuid | sí |  | FK → users.id |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

### plataforma_credencial_versiones

Historial inmutable de versiones de una credencial.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | bigint | no |  | PK |  |
| `company_id` | uuid | no |  | FK → companies.id |  |
| `credencial_id` | uuid | no |  | UQ, FK → plataforma_credenciales.id |  |
| `version` | integer | no |  | UQ |  |
| `credencial_jwe` | text | no |  |  |  |
| `kid` | text | no |  |  |  |
| `vigente_desde` | timestamp with time zone | no |  |  |  |
| `vigente_hasta` | timestamp with time zone | no |  |  |  |
| `rotada_por` | uuid | sí |  | FK → users.id |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |

### contrato_requisitos

Requisitos propios del contrato, además de los de la plantilla.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `company_id` | uuid | no |  | FK → companies.id |  |
| `contrato_id` | uuid | no |  | FK → contratos.id |  |
| `vinculo_tipo` | vinculo_tipo | no | `'otro'::vinculo_tipo` |  |  |
| `vinculo_ref` | uuid | sí |  | FK → contrato_plataformas.id |  |
| `ambito` | req_ambito | no |  |  |  |
| `titulo` | text | no |  |  |  |
| `obligatorio` | boolean | no | `true` |  |  |
| `cargo_id` | uuid | sí |  | FK → cargos.id |  |
| `origen` | requisito_origen | no | `'custom'::requisito_origen` |  |  |
| `requisito_template_id` | uuid | sí |  | FK → requisito_templates.id |  |
| `ejemplo_clave` | text | sí |  | FK → doc_ejemplos.clave |  |
| `vigencia_meses` | smallint | sí |  |  |  |
| `activo` | boolean | no | `true` |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

### contrato_plantilla_overrides

Reemplazo de la plantilla estándar de un ámbito para un contrato.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | PK |  |
| `company_id` | uuid | no |  | FK → companies.id |  |
| `contrato_id` | uuid | no |  | UQ, FK → contratos.id |  |
| `ambito` | req_ambito | no |  | UQ |  |
| `requisito_template_ids` | _uuid | no | `'{}'::uuid[]` |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
| `updated_at` | timestamp with time zone | no | `now()` |  |  |

### cumplimiento_snapshots

Fotografía diaria del cumplimiento por empresa y contrato; inmutable.

| Campo | Tipo | Nulo | Por defecto | Clave | Descripción |
|---|---|:---:|---|---|---|
| `id` | bigint | no |  | PK |  |
| `company_id` | uuid | no |  | UQ, FK → companies.id |  |
| `contrato_id` | uuid | sí |  | UQ, FK → contratos.id |  |
| `fecha` | date | no |  | UQ |  |
| `cumplimiento_pct` | smallint | no |  |  |  |
| `docs_ok` | integer | no | `0` |  |  |
| `docs_total` | integer | no | `0` |  |  |
| `personal_acreditados` | integer | no | `0` |  |  |
| `personal_total` | integer | no | `0` |  |  |
| `equipos_acreditados` | integer | no | `0` |  |  |
| `equipos_total` | integer | no | `0` |  |  |
| `alertas_criticas` | integer | no | `0` |  |  |
| `created_at` | timestamp with time zone | no | `now()` |  |  |
