# Diagrama entidad-relación

Relaciones entre las 38 tablas, sacadas de las **72 claves foráneas** reales de la base. Los diagramas usan Mermaid, que GitHub dibuja directamente al abrir este archivo. Se dividen por grupo para que se lean; las relaciones hacia tablas de otro grupo se marcan con la tabla de destino sin sus campos.

Notación: `||--o{` es uno a muchos (la tabla de la izquierda es la padre).

## Cuentas y autenticación

```mermaid
erDiagram
  companies {
    uuid id PK
    text nombre
    text rut
    citext email
    account_status status
    uuid approved_by FK
    timestamp_with_time_zone approved_at
    text rejection_reason
    text mas_campos_3
  }
  password_reset_tokens {
    uuid id PK
    uuid user_id FK
    text token_hash
    timestamp_with_time_zone expires_at
    timestamp_with_time_zone used_at
    timestamp_with_time_zone created_at
  }
  refresh_tokens {
    uuid id PK
    uuid user_id FK
    text token_hash
    timestamp_with_time_zone expires_at
    timestamp_with_time_zone revoked_at
    timestamp_with_time_zone created_at
  }
  users {
    uuid id PK
    citext email
    text password_hash
    user_role role
    uuid company_id FK
    account_status status
    timestamp_with_time_zone last_login_at
    timestamp_with_time_zone created_at
    text mas_campos_4
  }
  approved_by ||--o{ companies : "users"
  user_id ||--o{ password_reset_tokens : "users"
  user_id ||--o{ refresh_tokens : "users"
  company_id ||--o{ users : "companies"
  contrato_id ||--o{ users : "contratos"
```

## Catálogos globales

```mermaid
erDiagram
  faena_plataformas {
    uuid id PK
    uuid faena_id FK
    text nombre
    text descripcion
    text url
    text nota
    timestamp_with_time_zone created_at
    timestamp_with_time_zone updated_at
    text mas_campos_1
  }
  proveedores_catalogo {
    uuid id PK
    text categoria
    text nombre
    text localidad
    text certificacion
    uuid faena_id FK
    timestamp_with_time_zone created_at
    timestamp_with_time_zone updated_at
  }
  requisito_templates {
    uuid id PK
    req_ambito ambito
    text titulo
    text codigo
    req_tipo tipo
    boolean obligatorio
    text ejemplo_clave FK
    uuid faena_id FK
    text mas_campos_6
  }
  faena_id ||--o{ faena_plataformas : "faenas"
  faena_id ||--o{ proveedores_catalogo : "faenas"
  ejemplo_clave ||--o{ requisito_templates : "doc_ejemplos"
  faena_id ||--o{ requisito_templates : "faenas"
```

## Negocio por empresa

```mermaid
erDiagram
  company_faena_plataformas {
    uuid id PK
    uuid company_id FK
    uuid faena_plataforma_id FK
    plataforma_estado estado
    timestamp_with_time_zone created_at
    timestamp_with_time_zone updated_at
    text nota
    timestamp_with_time_zone solicitado_at
    text mas_campos_1
  }
  contratos {
    uuid id PK
    uuid company_id FK
    uuid faena_id FK
    text nombre
    text codigo
    date fecha_inicio
    date fecha_termino
    boolean renovacion_automatica
    text mas_campos_4
  }
  documento_archivos {
    uuid id PK
    uuid company_id FK
    uuid documento_id FK
    text filename
    text blob_path
    text content_type
    bigint size_bytes
    uuid uploaded_by FK
    text mas_campos_2
  }
  documentos {
    uuid id PK
    uuid company_id FK
    uuid template_id FK
    uuid sujeto_id FK
    uuid contrato_id FK
    text titulo
    boolean obligatorio
    doc_estado estado
    text mas_campos_5
  }
  licencias_internas {
    uuid id PK
    uuid company_id FK
    uuid sujeto_id FK
    text numero
    lim_estado estado
    date vence
    emsipor_estado emsipor_estado
    timestamp_with_time_zone created_at
    text mas_campos_1
  }
  sujetos {
    uuid id PK
    uuid company_id FK
    uuid contrato_id FK
    subject_type tipo
    subject_status estado
    text nombre
    text rut
    text cargo
    text mas_campos_9
  }
  company_id ||--o{ company_faena_plataformas : "companies"
  faena_plataforma_id ||--o{ company_faena_plataformas : "faena_plataformas"
  company_id ||--o{ contratos : "companies"
  faena_id ||--o{ contratos : "faenas"
  origen_ia_review_id ||--o{ contratos : "ia_reviews"
  company_id ||--o{ documento_archivos : "companies"
  documento_id ||--o{ documento_archivos : "documentos"
  ia_review_id ||--o{ documento_archivos : "ia_reviews"
  uploaded_by ||--o{ documento_archivos : "users"
  company_id ||--o{ documentos : "companies"
  contrato_id ||--o{ documentos : "contratos"
  sujeto_id ||--o{ documentos : "sujetos"
  template_id ||--o{ documentos : "requisito_templates"
  company_id ||--o{ licencias_internas : "companies"
  sujeto_id ||--o{ licencias_internas : "sujetos"
  cargo_id ||--o{ sujetos : "cargos"
  company_id ||--o{ sujetos : "companies"
  contrato_id ||--o{ sujetos : "contratos"
```

## Revisión documental y alertas

```mermaid
erDiagram
  actividad {
    bigint id PK
    uuid company_id FK
    uuid user_id FK
    actividad_tipo tipo
    text modulo
    text descripcion
    text entidad_tipo
    uuid entidad_id
    text mas_campos_3
  }
  alertas {
    uuid id PK
    uuid company_id FK
    alerta_severidad severidad
    alerta_estado estado
    alerta_origen origen
    text titulo
    text descripcion
    text plataforma
    text mas_campos_7
  }
  ia_hallazgos {
    uuid id PK
    uuid review_id FK
    hallazgo_tipo tipo
    text codigo
    text mensaje
    text campo
    text valor_detectado
    text valor_esperado
    text mas_campos_1
  }
  ia_reviews {
    uuid id PK
    uuid company_id FK
    uuid archivo_id FK
    ia_context context
    job_status status
    ia_resultado resultado
    numeric confianza
    jsonb campos_extraidos
    text mas_campos_4
  }
  company_id ||--o{ actividad : "companies"
  user_id ||--o{ actividad : "users"
  company_id ||--o{ alertas : "companies"
  contrato_id ||--o{ alertas : "contratos"
  documento_id ||--o{ alertas : "documentos"
  sujeto_id ||--o{ alertas : "sujetos"
  review_id ||--o{ ia_hallazgos : "ia_reviews"
  archivo_id ||--o{ ia_reviews : "documento_archivos"
  company_id ||--o{ ia_reviews : "companies"
```

## Operación

```mermaid
erDiagram
  eventos_calendario {
    uuid id PK
    uuid company_id FK
    text titulo
    evento_categoria categoria
    date fecha
    text descripcion
    uuid documento_id FK
    boolean completado
    text mas_campos_2
  }
  integraciones {
    uuid id PK
    uuid company_id FK
    integracion_tipo tipo
    integracion_estado estado
    text credenciales_ref
    jsonb config
    timestamp_with_time_zone ultima_sync_at
    timestamp_with_time_zone created_at
    text mas_campos_1
  }
  reportes {
    uuid id PK
    uuid company_id FK
    text nombre
    reporte_tipo tipo
    reporte_formato formato
    job_status status
    jsonb params
    text blob_path
    text mas_campos_3
  }
  reportes_programados {
    uuid id PK
    uuid company_id FK
    text nombre
    reporte_tipo tipo
    reporte_formato formato
    jsonb params
    text cron_expr
    boolean activo
    text mas_campos_3
  }
  sync_logs {
    bigint id PK
    uuid integracion_id FK
    uuid company_id FK
    sync_status status
    text mensaje
    integer registros_procesados
    timestamp_with_time_zone started_at
    timestamp_with_time_zone finished_at
  }
  company_id ||--o{ eventos_calendario : "companies"
  documento_id ||--o{ eventos_calendario : "documentos"
  company_id ||--o{ integraciones : "companies"
  company_id ||--o{ reportes : "companies"
  generado_por ||--o{ reportes : "users"
  company_id ||--o{ reportes_programados : "companies"
  company_id ||--o{ sync_logs : "companies"
  integracion_id ||--o{ sync_logs : "integraciones"
```

## Comercial

```mermaid
erDiagram
  facturas {
    uuid id PK
    uuid suscripcion_id FK
    uuid company_id FK
    text folio
    numeric monto
    text moneda
    factura_estado estado
    text gateway_ref
    text mas_campos_5
  }
  notificacion_preferencias {
    uuid id PK
    uuid company_id FK
    uuid user_id FK
    text evento
    boolean canal_email
    boolean canal_whatsapp
    timestamp_with_time_zone created_at
    timestamp_with_time_zone updated_at
  }
  suscripciones {
    uuid id PK
    uuid company_id FK
    uuid plan_id FK
    suscripcion_estado estado
    date trial_hasta
    date periodo_actual_desde
    date periodo_actual_hasta
    text medio_pago_ref
    text mas_campos_2
  }
  company_id ||--o{ facturas : "companies"
  suscripcion_id ||--o{ facturas : "suscripciones"
  company_id ||--o{ notificacion_preferencias : "companies"
  user_id ||--o{ notificacion_preferencias : "users"
  company_id ||--o{ suscripciones : "companies"
  plan_id ||--o{ suscripciones : "planes"
```

## Ampliación v1.1

```mermaid
erDiagram
  cargo_requisitos {
    uuid id PK
    uuid cargo_id FK
    uuid requisito_template_id FK
    boolean obligatorio
    timestamp_with_time_zone created_at
  }
  cargos {
    uuid id PK
    uuid company_id FK
    text nombre
    text nombre_normalizado
    cargo_categoria categoria
    boolean requiere_emsipor
    boolean activo
    timestamp_with_time_zone created_at
    text mas_campos_1
  }
  contrato_plantilla_overrides {
    uuid id PK
    uuid company_id FK
    uuid contrato_id FK
    req_ambito ambito
    uuid_array requisito_template_ids
    timestamp_with_time_zone created_at
    timestamp_with_time_zone updated_at
  }
  contrato_plataformas {
    uuid id PK
    uuid company_id FK
    uuid contrato_id FK
    uuid faena_plataforma_id FK
    text nombre
    text descripcion
    text url
    text color
    text mas_campos_9
  }
  contrato_requisitos {
    uuid id PK
    uuid company_id FK
    uuid contrato_id FK
    vinculo_tipo vinculo_tipo
    uuid vinculo_ref FK
    req_ambito ambito
    text titulo
    boolean obligatorio
    text mas_campos_8
  }
  cumplimiento_snapshots {
    bigint id PK
    uuid company_id FK
    uuid contrato_id FK
    date fecha
    smallint cumplimiento_pct
    integer docs_ok
    integer docs_total
    integer personal_acreditados
    text mas_campos_5
  }
  plataforma_credencial_versiones {
    bigint id PK
    uuid company_id FK
    uuid credencial_id FK
    integer version
    text credencial_jwe
    text kid
    timestamp_with_time_zone vigente_desde
    timestamp_with_time_zone vigente_hasta
    text mas_campos_2
  }
  plataforma_credenciales {
    uuid id PK
    uuid company_id FK
    uuid contrato_plataforma_id FK
    text nombre
    text usuario
    text credencial_jwe
    text kid
    integer version
    text mas_campos_7
  }
  cargo_id ||--o{ cargo_requisitos : "cargos"
  requisito_template_id ||--o{ cargo_requisitos : "requisito_templates"
  company_id ||--o{ cargos : "companies"
  company_id ||--o{ contrato_plantilla_overrides : "companies"
  contrato_id ||--o{ contrato_plantilla_overrides : "contratos"
  company_id ||--o{ contrato_plataformas : "companies"
  contrato_id ||--o{ contrato_plataformas : "contratos"
  faena_plataforma_id ||--o{ contrato_plataformas : "faena_plataformas"
  cargo_id ||--o{ contrato_requisitos : "cargos"
  company_id ||--o{ contrato_requisitos : "companies"
  contrato_id ||--o{ contrato_requisitos : "contratos"
  ejemplo_clave ||--o{ contrato_requisitos : "doc_ejemplos"
  requisito_template_id ||--o{ contrato_requisitos : "requisito_templates"
  vinculo_ref ||--o{ contrato_requisitos : "contrato_plataformas"
  company_id ||--o{ cumplimiento_snapshots : "companies"
  contrato_id ||--o{ cumplimiento_snapshots : "contratos"
  company_id ||--o{ plataforma_credencial_versiones : "companies"
  credencial_id ||--o{ plataforma_credencial_versiones : "plataforma_credenciales"
  rotada_por ||--o{ plataforma_credencial_versiones : "users"
  company_id ||--o{ plataforma_credenciales : "companies"
  contrato_plataforma_id ||--o{ plataforma_credenciales : "contrato_plataformas"
  created_by ||--o{ plataforma_credenciales : "users"
```
