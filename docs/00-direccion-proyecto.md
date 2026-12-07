# 00 — Dirección del Proyecto

**Proyecto:** Tazza Du Vita
**Tipo:** Aplicación web de comercio electrónico
**Versión del documento:** 1.4
**Fecha de creación:** 23 de noviembre de 2026
**Última actualización:** 7 de diciembre de 2026
**Estado:** Documento rector vigente; decisiones de Product Schema incorporadas.
**Responsable de las decisiones:** Responsable del proyecto

---

## 1. Propósito del documento

Este documento establece la dirección general del proyecto Tazza Du Vita. Su finalidad es mantener claros los objetivos, el alcance, las decisiones aprobadas y los criterios que orientarán el desarrollo del software.

También sirve como referencia para mantener la coherencia entre los requisitos, los diseños, la arquitectura, el código y las pruebas. Cualquier persona o herramienta que participe en el desarrollo deberá respetar las decisiones aquí registradas o proponer formalmente su modificación cuando exista una razón justificada.

Este documento no sustituye las especificaciones técnicas ni los requisitos detallados. Su función es establecer los acuerdos generales que deben respetarse en los demás documentos.

## 2. Descripción del proyecto

### 2.1. Contexto

Tazza Du Vita es un emprendimiento colombiano relacionado con la comercialización de productos de bienestar, entre ellos productos asociados con Gano Excel y Ganoderma lucidum.

El proyecto busca fortalecer su presencia digital mediante una plataforma web que permita presentar sus productos, facilitar las compras y administrar las operaciones comerciales.

La propuesta original contempla funcionalidades adicionales, como suscripciones mensuales, talleres, experiencias y herramientas de fidelización. Sin embargo, debido al tiempo disponible y a la necesidad de completar una primera versión funcional, estas características se desarrollarán de manera gradual.

### 2.2. Objetivo general

Desarrollar una aplicación web de comercio electrónico para Tazza Du Vita que permita a los clientes consultar productos, gestionar un carrito de compras y registrar pedidos, mientras los administradores disponen de herramientas para gestionar el catálogo y consultar las operaciones comerciales.

### 2.3. Objetivos específicos

1. Implementar mecanismos de registro, inicio de sesión y control de acceso.
2. Desarrollar un catálogo que permita consultar la información de los productos disponibles.
3. Implementar un carrito de compras para gestionar los productos seleccionados.
4. Permitir la confirmación y el registro de pedidos.
5. Desarrollar un panel administrativo para gestionar productos y consultar pedidos.
6. Mantener una interfaz adaptable a dispositivos móviles y de escritorio.
7. Aplicar prácticas de seguridad, organización del código y verificación funcional.
8. Evaluar la incorporación de pagos en línea según las condiciones técnicas y el tiempo disponible.

## 3. Estado conocido del proyecto

### 3.1. Desarrollo existente

Al 7 de diciembre de 2026, la referencia técnica es `develop` en `afb30f7` (PR #3); implementación `dcdabfb`. Se mantiene el frontend modular con catálogo, CRUD administrativo provisional y persistencia LocalStorage. Las pruebas de validación y almacenamiento del frontend fueron aprobadas.

El backend Express, la conexión MySQL y el esquema físico de categorías y productos están implementados. La migración se aplicó en desarrollo y pruebas; se aprobaron 34 pruebas del backend, 2 de conectividad y 31 de Product Schema (5 guardas y 26 pruebas reales). Consultar los Documentos 04 y 07.

### 3.2. Limitaciones conocidas

La autenticación sigue siendo provisional; no existen todavía Product Repository, servicios ni endpoints comerciales de productos. El frontend no utiliza la persistencia MySQL. Carrito, pedidos, permisos reales y pagos permanecen pendientes o condicionados según el alcance aprobado.

### 3.3. Verificación y continuidad

La rama local y `origin/develop` quedaron sincronizadas y limpias tras el PR #3, según la salida Git del responsable. Las pruebas reales se realizaron en MySQL 8.0.45; MySQL 8.4 no se ha validado. Antes de cada nueva tarea se comprobará la referencia vigente.

## 4. Alcance de la primera versión

La primera versión, denominada **V1**, tendrá como objetivo principal ofrecer una tienda virtual funcional.

El desarrollo se concentrará en completar correctamente los procesos comerciales básicos antes de incorporar funcionalidades complementarias.

### 4.1. Funcionalidades obligatorias

**F01 — Registro de usuarios**

Permitir que los clientes creen una cuenta mediante la información requerida, con validaciones adecuadas y almacenamiento seguro de sus credenciales.

**F02 — Inicio y cierre de sesión**

Permitir que los usuarios registrados accedan a su cuenta y finalicen su sesión mediante mecanismos de autenticación apropiados.

**F03 — Catálogo de productos**

Mostrar los productos disponibles con información relevante, como nombre, descripción, precio e imagen, cuando corresponda.

**F04 — Carrito de compras**

Permitir agregar productos, modificar cantidades, eliminar artículos y consultar el resumen de la compra.

**F05 — Confirmación y registro de pedidos**

Permitir revisar la información de la compra, confirmar el pedido y conservar un registro de la operación.

El registro del pedido no dependerá necesariamente de contar con una pasarela de pagos.

**F06 — Administración de productos**

Proporcionar un panel protegido desde el cual los administradores puedan registrar, consultar, modificar y gestionar los productos.

**F07 — Consulta y gestión básica de pedidos**

Permitir consultar los pedidos registrados y realizar las operaciones administrativas necesarias para su seguimiento.

**F08 — Roles y permisos**

Diferenciar los permisos de clientes y administradores, impidiendo que usuarios no autorizados accedan a operaciones restringidas.

**F09 — Adaptabilidad de la interfaz**

Mantener una experiencia de navegación funcional en dispositivos móviles y de escritorio.

### 4.2. Funcionalidades condicionadas

**F10 — Pagos en línea**

Se evaluará la integración de una pasarela de pagos una vez estén definidos el backend, el flujo de compra y las condiciones de seguridad.

Su implementación dependerá del tiempo disponible, la viabilidad técnica y los requisitos del proveedor seleccionado.

Si no resulta viable incorporarla en la V1, deberá existir un flujo de pedidos coherente que no simule pagos realizados ni marque operaciones como pagadas sin una confirmación válida.

### 4.3. Funcionalidades aplazadas

Las siguientes características quedan fuera del alcance obligatorio de la V1:

- Suscripciones mensuales y pagos recurrentes.
- Inscripciones a talleres, rituales y experiencias.
- Gestión de eventos y cupos.
- Programas avanzados de fidelización.
- Reportes comerciales avanzados.
- Automatizaciones complementarias.
- Aplicación móvil nativa o híbrida independiente.
- Integraciones empresariales que no sean necesarias para completar las funciones principales.

Estas funcionalidades podrán considerarse en versiones posteriores mediante una revisión de prioridades, requisitos y recursos.

## 5. Decisiones del proyecto

### 5.1. Sistema de identificación

Las decisiones importantes utilizarán el siguiente formato:

`DEC-AAAA-MM-NNN`

Donde:

- `DEC` identifica una decisión del proyecto.
- `AAAA` representa el año de registro.
- `MM` representa el mes de registro.
- `NNN` corresponde a un consecutivo dentro de ese mes.

Ejemplo: `DEC-2026-11-001`.

El identificador será permanente. Si una decisión cambia, se registrará una nueva decisión que haga referencia a la anterior, manteniendo la trazabilidad histórica.

### 5.2. Estados de las decisiones

**Aprobada:** decisión confirmada por el responsable del proyecto y vigente.

**Propuesta:** alternativa recomendada que todavía no ha sido aprobada.

**Pendiente:** asunto que requiere información adicional, evaluación o una decisión.

**Sustituida:** decisión que dejó de estar vigente porque fue reemplazada formalmente por otra.

**Histórica:** información procedente de versiones o documentos anteriores que no constituye por sí misma una decisión vigente.

### 5.3. Registro inicial de decisiones aprobadas

| Identificador | Decisión | Estado |
|---|---|---|
| DEC-2026-11-001 | El nombre oficial del proyecto es Tazza Du Vita. | Aprobada |
| DEC-2026-11-002 | La V1 priorizará una tienda virtual funcional. | Aprobada |
| DEC-2026-11-003 | El alcance obligatorio comprenderá autenticación, catálogo, carrito, pedidos y administración básica. | Aprobada |
| DEC-2026-11-004 | Los pagos en línea estarán condicionados a su viabilidad técnica y al tiempo disponible. | Aprobada |
| DEC-2026-11-005 | Las suscripciones, talleres y funcionalidades complementarias se aplazarán para etapas posteriores. | Aprobada |
| DEC-2026-11-006 | La documentación existente será revisada y consolidada antes de continuar con cambios estructurales en el código. | Aprobada |
| DEC-2026-11-007 | Se revisará el código actual antes de decidir cambios importantes de arquitectura o implementación. | Aprobada |
| DEC-2026-11-008 | Las decisiones relevantes sobre alcance y arquitectura requerirán aprobación del responsable del proyecto. | Aprobada |
| DEC-2026-11-009 | Se utilizará una documentación oficial consolidada para reducir duplicaciones y contradicciones. | Aprobada |

Estas decisiones representan acuerdos generales. Los detalles técnicos se registrarán en sus documentos correspondientes.

### 5.4. Decisiones adicionales aprobadas — 24/11/2026

Las siguientes decisiones complementan las del registro inicial. Se conservan los identificadores originales sin reutilizarlos.

| Identificador | Decisión | Estado |
|---|---|---|
| DEC-2026-11-010 | Backend con Node.js y Express; se conserva HTML, CSS y JavaScript modular en el frontend, sin migración a React durante la V1. | Aprobada |
| DEC-2026-11-011 | Motor de persistencia relacional: MySQL. El esquema físico y las herramientas de acceso a datos siguen sujetos a diseño. | Aprobada |
| DEC-2026-11-012 | Unificar Landing Page y Home en la página de inicio `index.html`, conservando el hero e incorporando secciones pertinentes. La eliminación de `pages/home.html` se verificará durante la implementación. | Aprobada |
| DEC-2026-11-013 | Los visitantes podrán consultar y agregar al carrito; la autenticación se exigirá al iniciar la confirmación de compra, conservando y conciliando el carrito. | Aprobada |
| DEC-2026-11-014 | Agregar al carrito no reserva stock; al crear el pedido e iniciar el pago se reservará temporalmente; la venta se consolidará tras verificar la aprobación del pago. | Aprobada |
| DEC-2026-11-015 | Estados comerciales de pedido: pendiente de pago, confirmado, en preparación, enviado, entregado y cancelado. Los estados financieros se gestionarán por separado. | Aprobada |
| DEC-2026-11-016 | Envíos a domicilio con cobertura comercial prevista en Colombia, sujetos a cobertura efectiva; sin punto de recogida en la V1. | Aprobada |
| DEC-2026-11-017 | El costo de envío se calculará mediante tarifas configurables; sin tarifa/cotización real válida no se permitirá pagar. | Aprobada |
| DEC-2026-11-018 | Pago externo alojado y retorno a Tazza Du Vita son aceptables; el resultado se verificará desde el backend. Se permiten reintentos seguros del mismo pedido. La integración real sigue condicionada. | Aprobada como diseño; integración condicionada |
| DEC-2026-11-019 | Cancelaciones solicitadas mediante contacto con la empresa; entrega confirmada manualmente por administración tras verificar con transportadora. | Aprobada |
| DEC-2026-11-020 | Los productos agotados permanecerán visibles, sin opción de compra; los desactivados se retirarán del catálogo público. | Aprobada |
| DEC-2026-11-021 | No se podrán alterar artículos, cantidades, precios ni total de un pedido pagado; las incidencias se gestionarán conforme a las políticas comerciales y legales. | Aprobada |
| DEC-2026-11-022 | Datos de entrega obligatorios: destinatario, teléfono, departamento, municipio y dirección; información adicional y segundo contacto opcionales; correo de la cuenta. Conservar instantánea histórica en el pedido. | Aprobada |

El detalle de las reglas, sus excepciones y su implementación se mantiene en los documentos especializados. La aprobación del diseño del flujo de pagos **no** equivale a contratar o integrar una pasarela.

### 5.5. Decisiones adicionales aprobadas — 04/12/2026

| Identificador | Decisión | Estado |
|---|---|---|
| DEC-2026-12-001 | CORE (ChatGPT) será el asistente principal para la coordinación, planificación, documentación, supervisión y seguimiento, con participación técnica cuando corresponda. | Aprobada |
| DEC-2026-12-002 | Claude será el colaborador técnico principal del proyecto. | Aprobada |
| DEC-2026-12-003 | Codex será el colaborador técnico alternativo cuando se necesite una segunda opinión o una capacidad específica. | Aprobada |
| DEC-2026-12-004 | Ningún asistente o colaborador podrá modificar archivos, configuraciones o datos del proyecto sin autorización expresa del responsable y dentro del alcance concedido. | Aprobada |
| DEC-2026-12-005 | La entrega de una tarea no equivale a su aceptación. El cierre requiere las verificaciones aplicables y la aprobación del responsable. | Aprobada |

Estas decisiones complementan los acuerdos anteriores y se aplican mediante el Documento 08. No modifican el alcance funcional ni las decisiones de arquitectura de la V1.

### 5.6. Decisiones de Product Schema — 06–07/12/2026

El responsable aprobó las recomendaciones de CORE sobre D-01 a D-15 del informe TAR-2026-12-001. Se registran agrupadas para mantener trazabilidad con TAR-2026-12-002. Los consecutivos siguientes se asignan en esta actualización documental.

| Identificador | Referencia | Decisión | Estado |
|---|---|---|---|
| DEC-2026-12-006 | D-01, D-03, D-06, D-14 | Nomenclatura física inglesa snake_case, tablas plurales; categorías independientes con FK; nombre 120 y descripción 1000; sin unicidad de nombre de producto ni SKU. | Aprobada |
| DEC-2026-12-007 | D-02, D-05, D-07 | Precio estrictamente positivo DECIMAL(10,2); la aplicación validará la longitud mínima de descripción y la precisión antes de persistir. | Aprobada |
| DEC-2026-12-008 | D-04, D-13, D-15 | Producto nuevo no publicado; imagen principal opcional; reservas fuera de Product Schema, sin cancelar las reglas de inventario aprobadas. | Aprobada |
| DEC-2026-12-009 | D-08, D-09 | DATETIME en UTC; actualización explícita de updated_at; migración de LocalStorage diferida. | Aprobada |
| DEC-2026-12-010 | D-10, D-11, D-12 | Migraciones SQL manuales versionadas, DDL administrativo y DML de tazza_app; pruebas de escritura exclusivamente en tazza_du_vita_test; mantener MySQL local actual y evaluar 8.4 por separado. | Aprobada |

## 6. Asuntos pendientes de definición

Las siguientes cuestiones no deben interpretarse como decisiones aprobadas.

| Identificador | Asunto | Estado |
|---|---|---|
| PEN-2026-11-001 | Tecnología backend aprobada; falta diseño detallado de módulos y API | Parcialmente resuelto |
| PEN-2026-11-002 | Motor MySQL, conexión y esquema de productos/categorías implementados; resto del esquema físico pendiente | Parcialmente resuelto |
| PEN-2026-11-003 | Carrito de visitante aprobado; faltan reglas técnicas de conciliación y persistencia | Parcialmente resuelto |
| PEN-2026-11-004 | Datos de entrega y seis estados aprobados; faltan transiciones y excepciones | Parcialmente resuelto |
| PEN-2026-11-005 | Reserva temporal y visibilidad de agotados aprobadas; vencimiento y conciliación pendientes | Parcialmente resuelto |
| PEN-2026-11-006 | Envíos nacionales y datos mínimos aprobados; tarifas reales, transportadoras y tiempos pendientes | Parcialmente resuelto |
| PEN-2026-11-007 | Proveedor de alojamiento y despliegue | Pendiente |
| PEN-2026-11-008 | Viabilidad e integración de pagos en línea | Pendiente |
| PEN-2026-11-009 | Alcance de la consulta y edición del perfil de usuario | Pendiente |
| PEN-2026-11-010 | Requisitos de facturación y obligaciones aplicables | Pendiente |

Las tecnologías principales de la V1 ya están aprobadas: Node.js con Express para el backend y MySQL para la persistencia. Las alternativas históricas que contradigan estas decisiones no se adoptarán sin registrar y aprobar formalmente un cambio. Los proveedores de alojamiento y demás servicios externos continúan pendientes de selección.

No se elegirán tecnologías únicamente porque hayan sido mencionadas en una actividad académica anterior.

## 7. Principios generales de desarrollo

### 7.1. Prioridad funcional

Se dará prioridad a completar funcionalidades necesarias para el funcionamiento de la tienda antes de incorporar características secundarias.

Una funcionalidad no se considerará terminada únicamente porque su interfaz esté construida. También deberá cumplir sus reglas de negocio, validaciones y pruebas correspondientes.

### 7.2. Simplicidad y mantenimiento

Se buscarán soluciones comprensibles y adecuadas al tamaño del proyecto.

No se incorporarán patrones, dependencias, bibliotecas o estructuras complejas sin una necesidad justificada.

Se procurará conservar y mejorar el código existente cuando sea razonable, evitando reescrituras innecesarias.

### 7.3. Seguridad

La seguridad formará parte del diseño y de la implementación.

Entre los principios mínimos se encuentran:

- Proteger las contraseñas mediante mecanismos de hash adecuados.
- Validar las entradas del lado del servidor.
- Comprobar los permisos antes de ejecutar operaciones protegidas.
- Evitar almacenar secretos en el código del frontend.
- Proteger el acceso y la modificación de datos.
- No considerar LocalStorage un mecanismo seguro de autenticación.
- Gestionar los errores sin revelar información sensible.

Las medidas específicas se definirán según la arquitectura seleccionada.

### 7.4. Calidad y pruebas

El desarrollo deberá acompañarse de verificaciones acordes con cada funcionalidad.

Se priorizarán pruebas de:

- Validaciones y reglas de negocio.
- Operaciones sobre productos.
- Registro y autenticación.
- Permisos de acceso.
- Carrito de compras.
- Registro y consulta de pedidos.
- Integración entre los componentes principales.

Los resultados deberán documentarse con evidencias cuando corresponda.

No se afirmará que una funcionalidad está validada si las pruebas no se han ejecutado o sus resultados son desconocidos.

### 7.5. Experiencia de usuario

La interfaz deberá facilitar la navegación y la realización de compras.

Se procurará mantener consistencia visual, claridad en los mensajes, adaptación a distintos tamaños de pantalla y criterios básicos de accesibilidad.

Los datos, precios e imágenes utilizados en producción deberán corresponder a información autorizada o verificada del negocio.

### 7.6. Desarrollo incremental

El trabajo se organizará mediante tareas pequeñas, priorizadas y verificables.

Cada cambio importante deberá partir de una necesidad identificada, considerar sus efectos sobre el sistema y comprobarse antes de darse por finalizado.

Se adoptarán prácticas ágiles cuando aporten utilidad, sin afirmar que se aplica Scrum formalmente si no se desarrollan sus roles, actividades y artefactos.

## 8. Organización y responsabilidades

### 8.1. Responsable del proyecto

El responsable del proyecto conserva la autoridad sobre las decisiones funcionales y técnicas relevantes.

Sus responsabilidades incluyen:

- Aprobar el alcance y los cambios importantes.
- Definir prioridades.
- Proporcionar información del negocio cuando sea necesaria.
- Revisar y aceptar las funcionalidades desarrolladas.
- Autorizar expresamente las modificaciones de archivos, configuraciones y datos del proyecto, así como los cambios relevantes de arquitectura y diseño.
- Aprobar el cierre y la integración de las tareas una vez revisadas y verificadas.

### 8.2. Coordinación y revisión

CORE (ChatGPT) será el asistente principal para mantener la continuidad del proyecto, organizar el trabajo, planificar tareas, revisar la documentación, identificar inconsistencias, evaluar propuestas y dar seguimiento a las actividades pendientes.

También podrá contribuir a las soluciones técnicas y a su verificación dentro de las autorizaciones concedidas.

Las recomendaciones deberán distinguir entre información comprobada, alternativas propuestas y decisiones aprobadas. CORE no sustituye la autoridad del responsable del proyecto.

### 8.3. Apoyo técnico al desarrollo

Claude será el colaborador técnico principal para analizar código, proponer soluciones, implementar cambios autorizados, elaborar pruebas y documentar resultados técnicos.

Codex será el colaborador técnico alternativo. Podrá participar cuando se requiera una segunda opinión, resolver una discrepancia o aprovechar una capacidad específica. No será necesario que ambos intervengan en todas las tareas.

Todos los asistentes y colaboradores deberán respetar el alcance aprobado, los estándares y las autorizaciones expresas del responsable. Una solicitud de análisis o propuesta no concede permiso para modificar archivos, configuraciones ni datos.

Las reglas operativas se establecen en el documento **08 — Protocolo de Colaboración y Gestión de Cambios**.

## 9. Organización de la documentación

### 9.1. Documentos oficiales

La documentación consolidada se organizará de la siguiente manera:

| Código | Documento |
|---|---|
| 00 | Dirección del Proyecto |
| 01 | Requisitos y Backlog |
| 02 | Procesos y Casos de Uso |
| 03 | Arquitectura Técnica |
| 04 | Modelo de Datos |
| 05 | Diseño de Interfaces |
| 06 | Estándares de Desarrollo |
| 07 | Implementación y Calidad |
| 08 | Protocolo de Colaboración y Gestión de Cambios |

Esta organización podrá ajustarse si aparecen necesidades justificadas.

### 9.2. Fuente de verdad

El Documento 00 será la referencia principal para el alcance, los objetivos y las decisiones generales del proyecto.

Cada documento complementario tendrá autoridad sobre los detalles de su área, siempre que no contradiga las decisiones aprobadas.

El código y las pruebas serán la evidencia principal de lo que está realmente implementado.

Cuando exista una diferencia entre documentación e implementación, se registrará como una discrepancia que debe resolverse. No se asumirá automáticamente que una de las dos versiones es correcta.

### 9.3. Documentación histórica

Los documentos elaborados durante etapas académicas anteriores se conservarán como antecedentes y evidencias del proceso de desarrollo.

No se considerarán especificaciones vigentes cuando contradigan la documentación oficial o las decisiones aprobadas.

### 9.4. Control de cambios

Las modificaciones importantes deberán seguir este procedimiento:

1. Identificar la necesidad de cambio.
2. Describir su justificación y sus posibles consecuencias.
3. Revisar su compatibilidad con las decisiones existentes.
4. Obtener aprobación cuando afecte alcance, arquitectura o reglas relevantes.
5. Actualizar los documentos correspondientes.
6. Implementar y verificar los cambios cuando corresponda.

Los cambios menores de redacción o formato podrán realizarse sin generar una nueva decisión, siempre que no alteren el significado del contenido. Si los realiza un asistente o colaborador, deberán estar comprendidos en una autorización expresa del responsable.

## 10. Etapas generales del proyecto

### Etapa 1 — Consolidación documental

**Estado:** En desarrollo.

Comprende la revisión de la documentación histórica, la resolución de inconsistencias y la creación de los documentos oficiales.

**Resultado esperado:** documentación coherente que sirva como referencia para el desarrollo.

### Etapa 2 — Diagnóstico del código actual

**Estado:** Línea base verificada para los incrementos actuales.

Se examinó una copia del repositorio y se identificaron las funcionalidades existentes, las principales limitaciones y los componentes reutilizables. Las correcciones locales posteriores, especialmente las de nomenclatura, deberán comprobarse antes de comenzar modificaciones estructurales.

**Resultado obtenido:** diagnóstico inicial del frontend y lista de funcionalidades pendientes.

**Condición de cierre:** confirmar que la copia local de trabajo coincide con la línea base utilizada para planificar la implementación.

### Etapa 3 — Planificación de implementación

**Estado:** En desarrollo.

Comprende la definición de tareas, dependencias, tecnologías y criterios de aceptación necesarios para completar la V1.

**Resultado esperado:** plan de implementación basado en el estado real del proyecto.

### Etapa 4 — Implementación incremental

**Estado:** En desarrollo.

Comprende el desarrollo, integración y corrección de las funcionalidades priorizadas.

**Resultado esperado:** primera versión funcional de la tienda virtual.

### Etapa 5 — Validación y preparación de entrega

**Estado:** Pendiente.

Comprende las pruebas finales, corrección de defectos, revisión de requisitos y preparación de evidencias.

**Resultado esperado:** versión verificada y documentación correspondiente a las funcionalidades realmente completadas.

Las etapas podrán solaparse cuando resulte conveniente, pero no deberán utilizarse para declarar completado trabajo que aún no haya sido verificado.

### Actualización del plan tras el diagnóstico del repositorio

Se revisó el ZIP del código actualizado. Se identificó frontend modular, CRUD de productos y pruebas limitadas, pero no un backend comercial ni persistencia centralizada. Se realizaron posteriormente correcciones de nomenclatura en el equipo del responsable, reportadas como funcionales, que requerirán verificación al integrar nuevos cambios. Actualización al 07/12/2026: Backend Setup, MySQL Connection y Product Schema están integrados; el siguiente incremento técnico será Product Repository, sujeto a la revisión de prioridades académicas y técnicas.

## 11. Criterios generales de finalización de la V1

La primera versión podrá considerarse funcionalmente completada cuando se haya comprobado que:

1. Los usuarios pueden registrarse, iniciar sesión y cerrar sesión correctamente.
2. El catálogo muestra los productos y su información de manera adecuada.
3. El carrito permite agregar, modificar y eliminar productos respetando las reglas definidas.
4. Los clientes pueden confirmar y registrar pedidos mediante un flujo coherente.
5. Los pedidos conservan la información necesaria para su consulta y seguimiento.
6. Los administradores pueden gestionar productos y consultar pedidos.
7. Los permisos impiden operaciones administrativas no autorizadas.
8. La interfaz funciona de manera adecuada en los dispositivos contemplados.
9. Las pruebas esenciales se han ejecutado y los defectos críticos conocidos están resueltos.
10. La documentación refleja las funcionalidades y tecnologías realmente utilizadas.

La ausencia de pagos en línea no impedirá declarar completado el alcance obligatorio de la V1, siempre que el flujo alternativo de pedidos esté definido, implementado y validado.

La finalización de la V1 no equivale automáticamente a una autorización para operar comercialmente en producción. Las condiciones de seguridad, infraestructura y obligaciones aplicables deberán evaluarse por separado.

## 12. Consideraciones finales

Tazza Du Vita continuará desarrollándose de manera gradual, priorizando una base funcional y mantenible sobre la incorporación apresurada de características adicionales.

Las decisiones se tomarán considerando las necesidades del proyecto, las posibilidades técnicas, el tiempo disponible y la evidencia obtenida durante el desarrollo.

El propósito de esta documentación es facilitar el trabajo, mantener la coherencia y permitir que el proyecto evolucione sin perder el registro de sus decisiones.

---

## Historial de versiones

| Versión | Fecha | Descripción |
|---|---|---|
| 1.4 | 07/12/2026 | Registro de decisiones de Product Schema y actualización del estado técnico. |
| 1.3 | 04/12/2026 | Actualización de responsabilidades, autorizaciones y criterios de aceptación de tareas. |
| 1.2 | 27/11/2026 | Correcciones de consistencia documental. |
| 1.1 | 24/11/2026 | Actualización tras el diagnóstico del repositorio y acuerdos sobre tecnologías, navegación y proceso comercial. |
| 1.0 | 23/11/2026 | Creación del documento rector a partir de la revisión documental y las decisiones iniciales de alcance. |

**Próxima revisión prevista:** al definir el siguiente incremento y revisar decisiones comerciales pendientes.
