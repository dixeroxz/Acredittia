# ACREDITTIA — Producto: módulos y pantallas

Recorrido por lo que hace el sistema hoy, con capturas del sistema real levantado con Docker el 28 de noviembre de 2026. Las capturas están en la carpeta `capturas/`.

> **Sobre los datos de las capturas.** Todas las personas, empresas, patentes y RUT que aparecen son **sintéticos**: se generaron con un script solo para esta evidencia, sobre una empresa llamada "DEMO SpA". No corresponden a personas ni empresas reales. Dos pantallas merecen una aclaración: la de **Indicadores de negocio** (consola interna) muestra cifras de un simulador, no métricas reales de la empresa; y la **portada** contiene textos de marketing que no son resultados medidos.

## 1. Qué es ACREDITTIA

Una plataforma web para que las empresas contratistas de faenas mineras gestionen en un solo lugar la acreditación de su empresa, su personal y sus equipos frente a los mandantes. Cada faena y cada contrato exigen un conjunto de documentos con vigencia; la plataforma instancia ese conjunto de requisitos, recibe los archivos, revisa los documentos, calcula vencimientos y avisa con alertas antes de que algo venza.

Actores del sistema:

| Actor | Qué hace |
|---|---|
| Empresa contratista (rol `company`) | Crea contratos, da de alta personal y equipos, sube documentos, revisa alertas y reportes |
| Administrador de contrato (rol `contract_admin`) | Ve y opera solo un contrato de su empresa |
| Administrador de ACREDITTIA (rol `admin`) | Aprueba o rechaza empresas, administra catálogos y plantillas, puede ver el sistema como una empresa (impersonación visible) |

## 2. Flujo principal

1. La empresa se registra (queda *pendiente*).
2. El administrador aprueba la solicitud.
3. La empresa inicia sesión y crea un **contrato** en una faena: el sistema genera su checklist de documentos de empresa.
4. Da de alta **personal** y **equipos**: el sistema genera su checklist (13 documentos por trabajador y 10 por equipo; 9 más del expediente EMSIPOR si el trabajador es conductor).
5. Sube los documentos: el archivo va directo al almacenamiento con una dirección firmada y el sistema lo **revisa** (hoy con una revisión simulada).
6. El sistema calcula el estado (vigente, por vencer, vencido, faltante), genera **alertas** y alimenta el **dashboard**, el **calendario** y los **reportes**.

## 3. Pantallas

### 3.1 Portada y acceso

Portada pública con acceso al ingreso y registro (`/`), y pantalla de ingreso con pestañas Ingresar y Crear cuenta (`/login`).

![Portada](capturas/01-landing.png)

![Ingreso](capturas/02-login.png)

### 3.2 Inicio (dashboard)

Cinco indicadores (contratos activos, faenas activas, personal acreditado, equipos acreditados, cumplimiento general), acciones pendientes por documento faltante, cumplimiento por contrato, alertas importantes y actividad reciente.

![Dashboard](capturas/03-dashboard.png)

### 3.3 Contratos

Listado de contratos por faena con su estado y cumplimiento, y vista de detalle con pestañas: Resumen, Chat, Documentos, Documentos de faena, Carpeta de arranque, Empresa, Personal, Vehículos y equipos, Licencia interna, Agentes, Alertas, entre otras. Cada contrato muestra además las plataformas de acreditación del mandante y su estado de acceso. Algunas pestañas (Chat, Documentos de faena, Carpeta de arranque, Agentes) son prototipos de interfaz sin backend; ver la sección 4.

![Contratos](capturas/04-contratos.png)

![Detalle del contrato — resumen](capturas/05-contrato-detalle-resumen.png)

![Detalle del contrato — documentos](capturas/05-contrato-detalle-documentos.png)

![Detalle del contrato — alertas](capturas/05-contrato-detalle-alertas.png)

### 3.4 Personal y equipos

Listados con búsqueda, filtros por estado, faena y cargo, indicadores (acreditados, por vencer, vencidos), certificaciones principales y exportación. La identidad se agrupa por RUT (personal) y por patente (flota) aunque la persona o el vehículo estén en varios contratos.

![Personal](capturas/06-personal.png)

![Equipos](capturas/07-equipos.png)

### 3.5 Alertas

Bandeja con alertas críticas, advertencias e informativas, filtros por estado, tipo, ámbito y faena o contrato, lectura individual y masiva.

![Alertas](capturas/08-alertas.png)

### 3.6 Requisitos y plantillas

Catálogo de requisitos exigidos con tipo, ámbito, obligatoriedad, vigencia y documentos asociados. Las plantillas por ámbito (empresa, personal, equipo, EMSIPOR) las administra ACREDITTIA y pueden personalizarse por contrato.

![Requisitos](capturas/09-requisitos.png)

### 3.7 Calendario

Vencimientos proyectados desde los documentos más eventos manuales, en vistas mes, semana, día y agenda.

![Calendario](capturas/10-calendario.png)

### 3.8 Reportes

Cinco tipos de reporte (estado de acreditación, cumplimiento de requisitos, personal acreditado, equipos y vehículos, vencimientos), historial, y reportes programados con expresión cron. También hay exportación directa a CSV y Excel desde los listados.

![Reportes](capturas/11-reportes.png)

### 3.9 Faenas y mandantes

Catálogo de las 8 faenas sembradas, agrupadas por mandante, con el avance de documentos, personal y equipos de la empresa en cada una.

![Faenas](capturas/12-faenas.png)

### 3.10 Integraciones

Pantalla para conectar plataformas externas. **Hoy los conectores son esqueletos**: se pueden registrar, pero la sincronización responde que el conector aún no está implementado (faltan los contratos de API de cada plataforma).

![Integraciones](capturas/13-integraciones.png)

### 3.11 Administración de ACREDITTIA

Panel del administrador con empresas activas, solicitudes pendientes, cumplimiento global y operación de la plataforma.

![Panel de administración](capturas/14-admin.png)

La pantalla de indicadores de negocio pertenece a la consola interna y **lee un simulador** (`NEXT_PUBLIC_OPS_MOCK=1`): las cifras no son reales.

![Indicadores de negocio (datos simulados)](capturas/15-indicadores.png)

## 4. Qué está conectado a la API y qué es prototipo de interfaz

Una parte de la interfaz se construyó como **prototipo solo de frontend**: guarda su estado en el navegador (`localStorage`) con datos de ejemplo definidos en `frontend/lib/front-only.ts`, porque el backend aún no tiene esos módulos. Es importante distinguirlos al evaluar el sistema.

| Pantalla o pestaña | Conectada al backend | Observación |
|---|:---:|---|
| Registro, ingreso, recuperación de contraseña | Sí | Sin envío de correo (no hay SMTP) |
| Inicio (dashboard), Contratos, Personal, Equipos, Alertas, Requisitos, Calendario, Reportes, Faenas | Sí | Datos desde la API y PostgreSQL |
| Pestañas del contrato: Resumen, Documentos, Empresa, Personal, Vehículos y equipos, Licencia interna, Requisitos, Alertas, Historial | Sí | |
| Plataformas del contrato y credenciales cifradas | Sí | API `/contratos/{id}/plataformas…` |
| Panel de administración (empresas y solicitudes) | Sí | |
| Pestañas del contrato: Chat, Documentos de faena, Carpeta de arranque, Agentes | **No** | Prototipo local: el chat responde con reglas locales, no con un servicio de IA |
| Control laboral (`/laboral`) | **No** | Prototipo local con períodos y documentos de ejemplo |
| Usuarios del contrato (asignación ADC) y reglas de correo de alertas | **No** | Prototipo local; no se envían correos |
| "Operación de la plataforma" del panel admin (métricas SaaS, salud de clientes, buscador global, auditoría) | **No** | Datos de ejemplo del frontend |
| Usuarios, Sistemas e Indicadores (consola interna) | **No** | Leen el simulador de la consola (`NEXT_PUBLIC_OPS_MOCK=1`); la consola real no está montada |
| Integraciones | Parcial | Se registran conectores, pero la sincronización responde "no implementado" |
| Suscripción y facturas | Parcial | API con ciclo de estados; sin pasarela de pago |

## 5. Otros módulos presentes en el código

| Módulo | Dónde | Estado |
|---|---|---|
| Licencia interna EMSIPOR | pestaña del contrato | Implementado (expediente de 9 documentos, estado derivado por trigger) |
| Cargos | `/cargos` | Implementado (catálogo base y de la empresa; cada cargo exige documentos) |
| Configuración | `/configuracion` | Pestañas Empresa, Mi cuenta, Usuarios y Notificaciones |
| Suscripciones y facturas | API `/suscripcion`, `/planes`, `/facturas` | Modelo y ciclo de estados implementados; **sin pasarela de pago** |
| Webhooks (WhatsApp, pagos) | API `/webhooks/*` | Recepción con verificación de firma; sin proveedor conectado |
| Credenciales de plataforma | API `/contratos/{id}/plataformas…` | Se guardan cifradas (JWE); el secreto no vuelve a salir por la API |
