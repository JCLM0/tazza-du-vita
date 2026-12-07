# Tazza Du Vita

**Aplicación web de comercio electrónico**

**Versión documental de referencia:** 1.4  
**Última actualización:** 7 de diciembre de 2026

Tazza Du Vita es un proyecto de software orientado a fortalecer la presencia digital de un emprendimiento colombiano dedicado a la comercialización de productos de bienestar, incluidos productos relacionados con Gano Excel y Ganoderma lucidum.

El objetivo es desarrollar una tienda virtual que permita consultar productos, realizar pedidos y administrar las operaciones comerciales desde una plataforma web.

El desarrollo se realiza de manera incremental, priorizando una primera versión funcional (V1) antes de incorporar características adicionales como suscripciones, talleres y programas de fidelización.

## 1. Estado del proyecto

**Estado general:** En desarrollo.

El proyecto cuenta con una base de frontend construida con HTML, CSS y JavaScript modular.

Estado conocido al 7 de diciembre de 2026, con Product Schema integrado en `develop` en `afb30f7` (PR #3); implementación `dcdabfb`:

| Componente | Estado conocido |
|---|---|
| Frontend web | Implementado parcialmente |
| Catálogo de productos | Implementación inicial |
| Panel administrativo de productos | CRUD funcional en el prototipo |
| Persistencia de productos | LocalStorage, provisional |
| Autenticación | Mecanismo provisional, no seguro para producción |
| Carrito de compras | Pendiente de implementación |
| Gestión de pedidos | Pendiente de implementación |
| Backend comercial | Pendiente de implementación |
| Base de datos MySQL | Conexión operativa; esquema `categories` y `products` implementado en desarrollo y pruebas |
| Infraestructura backend | Express, pool MySQL y endpoints `/api/health` y `/api/health/db` operativos |
| Acceso a datos de productos y API comercial | Pendientes |
| Pagos en línea | Integración condicionada |

Los avances del backend están integrados mediante los PR #1 (Backend Setup, `c54c53a`), #2 (MySQL Connection, `2f2e0dc`) y #3 (Product Schema, `afb30f7`). El frontend sigue utilizando LocalStorage para productos; no existe aún integración comercial con MySQL.

**Importante:** la existencia de una interfaz o un prototipo no significa que su funcionalidad esté preparada para operar comercialmente.

## 2. Alcance de la primera versión

La V1 tendrá como objetivo ofrecer las funciones esenciales de una tienda virtual.

### Funcionalidades principales

- Registro, inicio y cierre de sesión.
- Autenticación y autorización por roles.
- Catálogo público de productos.
- Consulta de información y disponibilidad.
- Carrito de compras para visitantes y clientes.
- Confirmación y registro de pedidos.
- Consulta de pedidos por parte de los clientes.
- Administración de productos y existencias.
- Consulta y gestión administrativa de pedidos.
- Interfaz adaptable a dispositivos móviles y de escritorio.

### Pagos en línea

La integración de pagos electrónicos es una funcionalidad prioritaria, pero condicionada a su viabilidad técnica, al proveedor seleccionado y al tiempo disponible.

El diseño contempla un checkout alojado por el proveedor, verificación de pagos desde el backend y reintentos seguros sin duplicar pedidos ni cobros.

Si la integración no se incorpora en la V1, deberá definirse y verificarse un procedimiento alternativo de atención de pedidos.

### Funcionalidades futuras

Quedan fuera del alcance obligatorio de la V1:

- Suscripciones mensuales y pagos recurrentes.
- Talleres, rituales y eventos.
- Programas avanzados de fidelización.
- Reportes comerciales avanzados.
- Automatizaciones complementarias.
- Aplicación móvil independiente.

Su incorporación requerirá una nueva evaluación del alcance.

## 3. Tecnologías

### Frontend existente

- HTML5.
- CSS3.
- JavaScript modular (ES Modules).

La implementación actual utiliza JavaScript sin frameworks de frontend como React.

### Backend seleccionado

- Node.js.
- Express.js.

### Base de datos seleccionada

- MySQL.

Node.js y Express están implementados; la conexión utiliza `mysql2/promise`. MySQL 8.0.45 fue verificado localmente. Se busca compatibilidad con MySQL 8.4 LTS, aún no comprobada mediante ejecución real.

### Herramientas de desarrollo

- Visual Studio Code.
- Git.
- GitHub.
- Herramientas de pruebas y desarrollo que se confirmen durante la configuración técnica.

No se incorporarán nuevas dependencias sin evaluar su necesidad y compatibilidad con el proyecto.

## 4. Arquitectura

La aplicación seguirá una arquitectura modular con separación de responsabilidades.

Se contemplan tres áreas principales:

**Frontend:** presentación de información, navegación e interacción con los usuarios.

**Backend:** procesamiento de solicitudes, autenticación, autorización, validaciones y reglas de negocio.

**Persistencia:** almacenamiento centralizado y administración de los datos mediante MySQL.

La comunicación entre frontend y backend se plantea mediante una API REST con intercambio de información JSON.

Se mantendrá una organización por capas, utilizando principios de MVC cuando resulten adecuados.

La arquitectura definitiva de los módulos, los endpoints y el modelo físico de datos se documentará durante su implementación.

Para mayor información, consultar [03 — Arquitectura Técnica](docs/03-arquitectura-tecnica.md).

## 5. Estructura del proyecto

La organización general contempla:

```text
tazza-du-vita/
├── assets/                 # Recursos gráficos y estáticos
├── backend/                # API Express, conexión MySQL, migraciones y pruebas
├── css/                    # Estilos de la aplicación
├── docs/                   # Documentación oficial
│   ├── 00-direccion-proyecto.md
│   ├── 01-requisitos-backlog.md
│   ├── 02-procesos-casos-uso.md
│   ├── 03-arquitectura-tecnica.md
│   ├── 04-modelo-datos.md
│   ├── 05-diseno-interfaces.md
│   ├── 06-estandares-desarrollo.md
│   ├── 07-implementacion-calidad.md
│   └── 08-protocolo-colaboracion.md
├── js/                     # JavaScript del frontend
├── pages/                  # Páginas HTML adicionales
├── tests/                  # Pruebas Unitarias
├── index.html              # Entrada principal
├── package.json
└── README.md               # Presentación del repositorio
```

Esta estructura representa las carpetas principales conocidas y la documentación consolidada. No es un inventario exhaustivo.

El backend contiene `src/`, `db/migrations/`, `tests/` y su propio README y configuración. Consultar [backend/README.md](backend/README.md) para el procedimiento técnico vigente.

## 6. Ejecución en desarrollo

### Requisitos actuales

- Un navegador web moderno.
- Un editor de código, preferiblemente Visual Studio Code.
- Git para el control de versiones.
- Node.js 20.12 o superior para la carga nativa de `.env` y npm.
- MySQL Server (entorno local verificado: 8.0.45).

El frontend existente utiliza módulos JavaScript, por lo que se recomienda ejecutarlo mediante un servidor de desarrollo local en lugar de abrir los archivos directamente con el protocolo `file://`.

### Ejecutar el frontend

1. Clonar el repositorio:

```bash
git clone https://github.com/JCLM0/tazza-du-vita.git
```

2. Abrir la carpeta del proyecto en Visual Studio Code.

3. Ejecutar la aplicación mediante un servidor local compatible con archivos estáticos y módulos JavaScript.

4. Acceder a `index.html` desde la dirección proporcionada por el servidor.

La rama de referencia para desarrollo es `develop`. El frontend se ejecuta mediante un servidor estático local.

### Backend y base de datos

Consultar [backend/README.md](backend/README.md) antes de configurar el entorno. Desde la raíz:

```bash
cd backend
npm install
npm start
```

Antes de iniciar, configurar `.env` a partir de `.env.example` con una cuenta de aplicación de mínimo privilegio y la base `tazza_du_vita`. Para pruebas de esquema, configurar `.env.test` a partir de `.env.test.example` con destino exclusivo `tazza_du_vita_test`. Los dos archivos locales están excluidos de Git. En MySQL local puede requerirse `DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true`; no habilitarlo para hosts remotos.

En una instalación nueva, el propietario debe aplicar manualmente `backend/db/migrations/001-create-categories-and-products.sql` con una cuenta administrativa, verificando primero la base seleccionada. No repetir la migración sobre tablas existentes ni ejecutar DDL con `tazza_app`. Las bases locales del propietario ya contienen ambas tablas.

El servidor escucha por defecto en `http://localhost:4000`. Los endpoints GET `/api/health` y `/api/health/db` permiten comprobar el servicio y la conexión. La primera ruta no consulta MySQL.

## 7. Pruebas

Resultados locales reportados y revisados al cierre técnico de Product Schema (MySQL 8.0.45):

| Comando | Ubicación | Resultado |
|---|---|---|
| `npm test` | Raíz | Validación y persistencia del frontend aprobadas |
| `npm test` | `backend/` | 34/34 aprobadas |
| `npm run test:integration` | `backend/` | 2/2 aprobadas; conectividad real, solo lectura |
| `npm run test:integration:schema` | `backend/` | 31/31 aprobadas: 5 guardas aisladas y 26 pruebas reales del esquema; 0 fallos u omisiones |

Las pruebas de escritura requieren la base exacta `tazza_du_vita_test`, configuración independiente, InnoDB, modo estricto y claves foráneas activas. No forman parte de `npm test`. No ejecutar contra desarrollo ni producción.

Estos resultados no acreditan el funcionamiento integral de registro, permisos, compras o API de productos. La validación en MySQL 8.4 sigue pendiente. Consultar [07 — Implementación y Calidad](docs/07-implementacion-calidad.md).

## 8. Documentación oficial

La documentación vigente se encuentra en la carpeta [`docs/`](docs/).

| Documento | Contenido |
|---|---|
| [00 — Dirección del Proyecto](docs/00-direccion-proyecto.md) | Alcance, objetivos, decisiones y asuntos pendientes |
| [01 — Requisitos y Backlog](docs/01-requisitos-backlog.md) | Requisitos funcionales, no funcionales e historias de usuario |
| [02 — Procesos y Casos de Uso](docs/02-procesos-casos-uso.md) | Actores, procesos y reglas de negocio |
| [03 — Arquitectura Técnica](docs/03-arquitectura-tecnica.md) | Organización de componentes y decisiones arquitectónicas |
| [04 — Modelo de Datos](docs/04-modelo-datos.md) | Entidades, relaciones e integridad |
| [05 — Diseño de Interfaces](docs/05-diseno-interfaces.md) | Navegación, componentes y criterios de interfaz |
| [06 — Estándares de Desarrollo](docs/06-estandares-desarrollo.md) | Convenciones, seguridad, Git y calidad del código |
| [07 — Implementación y Calidad](docs/07-implementacion-calidad.md) | Planificación, pruebas y seguimiento del desarrollo |
| [08 — Protocolo de Colaboración](docs/08-protocolo-colaboracion.md) | Responsabilidades, autorizaciones y revisión de cambios |

### Criterios de consulta

El Documento 00 contiene las decisiones generales aprobadas.

Los Documentos 01 y 02 definen los requisitos y comportamientos esperados.

Los Documentos 03 al 06 orientan el diseño y la implementación técnica.

Los Documentos 07 y 08 establecen los procedimientos de trabajo, calidad y colaboración.

El código y las pruebas constituyen la evidencia del estado real de implementación.

Cuando se detecte una contradicción entre la documentación y el código, deberá analizarse y resolverse; no se asumirá automáticamente que uno de los dos es correcto.

## 9. Convenciones de desarrollo

El proyecto establece las siguientes convenciones principales:

| Elemento | Convención |
|---|---|
| Variables y funciones JavaScript | Inglés, `camelCase` |
| Clases | `PascalCase` |
| Archivos y carpetas propios | `kebab-case` |
| Clases e identificadores HTML/CSS | `kebab-case` |
| Constantes de configuración | `UPPER_SNAKE_CASE`, cuando corresponda |
| Textos visibles para el usuario | Español |
| Control de versiones | Git |

Los cambios deberán ser comprensibles, verificables y respetar las funcionalidades existentes.

No se realizarán refactorizaciones extensas ni migraciones de framework sin justificación y aprobación.

Consultar [06 — Estándares de Desarrollo](docs/06-estandares-desarrollo.md).

## 10. Organización del trabajo

El desarrollo se realiza mediante incrementos funcionales.

El responsable del proyecto conserva la autoridad sobre el alcance, las prioridades y las decisiones técnicas importantes.

### Colaboración técnica

**Responsable del proyecto:** conserva la autoridad final, define prioridades, autoriza las modificaciones y decide la aceptación de los resultados.

**CORE (ChatGPT):** asistente principal para dirección, coordinación, planificación, documentación, análisis, revisión, supervisión y seguimiento. Puede contribuir a las soluciones técnicas dentro de las autorizaciones concedidas.

**Claude:** colaborador técnico principal para análisis de código, propuestas, implementación autorizada, corrección de defectos y pruebas mediante tareas delimitadas.

**Codex:** colaborador técnico alternativo para segundas opiniones, discrepancias, bloqueos o tareas en las que aporte una capacidad específica.

Una solicitud de análisis o propuesta no autoriza modificar archivos, configuraciones o datos. Toda modificación por asistentes o colaboradores requiere autorización expresa del responsable dentro del alcance acordado. Las instalaciones de dependencias y operaciones de Git que cambien el repositorio requieren autorización específica.

Antes de trabajar sobre el código se identificará la referencia vigente y se consultarán los componentes pertinentes. Los resultados deberán revisarse y verificarse; una entrega no equivale a una tarea aceptada. El responsable decide el cierre y la integración de cambios.

Consultar [00 — Dirección del Proyecto](docs/00-direccion-proyecto.md) y [08 — Protocolo de Colaboración](docs/08-protocolo-colaboracion.md).

## 11. Control de versiones

El código y la documentación se mantienen bajo Git.

La estrategia de trabajo contempla:

- `main`: versión estable.
- `develop`: integración del desarrollo.
- `feature/...`: desarrollo de funcionalidades.
- `fix/...`: correcciones.

Las modificaciones deberán registrarse mediante commits descriptivos y verificarse antes de integrarse.

Los cambios importantes de arquitectura, requisitos o reglas de negocio requerirán aprobación.

## 12. Consideraciones de seguridad

La implementación actual todavía no está preparada para operaciones comerciales reales.

Antes de utilizar el sistema en producción deberán verificarse, como mínimo:

- Autenticación segura.
- Protección de contraseñas.
- Control de acceso desde el backend.
- Validación de datos.
- Persistencia e integridad de pedidos.
- Protección de datos personales.
- Control de inventario.
- Configuración segura de servicios externos.
- Respaldos y recuperación.
- Requisitos legales y comerciales aplicables.

No deberán utilizarse mecanismos de autenticación provisionales ni simulaciones de pago para procesar compras reales.

## 13. Próximos pasos

1. Organizar las prioridades académicas y técnicas antes de iniciar el siguiente incremento.
2. Implementar Product Repository para el acceso a categorías y productos.
3. Alinear las validaciones con el esquema y definir Product Service y los contratos de Product API.
4. Implementar autenticación y permisos antes de habilitar operaciones administrativas reales.
5. Integrar el catálogo y la administración con la API, sustituyendo progresivamente LocalStorage.
6. Implementar carrito y pedidos, resolver las reglas de inventario pendientes y evaluar pagos electrónicos.
7. Verificar regresiones y preparar la validación de la V1.

La secuencia es preliminar y podrá ajustarse según dependencias, prioridades y verificaciones. Product Schema no incluye la migración de datos del navegador ni endpoints comerciales.

---

## Estado de esta documentación

**Versión documental de referencia:** 1.4
**Última actualización del README:** 7 de diciembre de 2026.

La versión 1.4 registra la infraestructura del backend y Product Schema ya integrados, las decisiones físicas aprobadas y los resultados de verificación. La metodología de colaboración de la v1.3 permanece vigente.

Este README presenta el estado conocido y el alcance aprobado de Tazza Du Vita. Deberá actualizarse cuando se verifiquen nuevos avances, se modifiquen las decisiones principales o cambien los procedimientos de instalación y ejecución.
