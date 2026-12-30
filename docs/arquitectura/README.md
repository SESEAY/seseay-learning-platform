# SESEAY · Documentación de arquitectura

Preparada el **26 de noviembre de 2026** a partir del código de este repositorio.

La plataforma usa React, una API modular Node.js / Express, Prisma y PostgreSQL. Docker Compose define el entorno de desarrollo y una configuración de producción con Caddy y Nginx. Los diagramas describen la implementación disponible; no se verificó un servidor en ejecución.

## Contenido

- [Galería visual](galeria.html): 12 diagramas en PNG y SVG.
- [Catálogo de API](API.md): 86 operaciones con referencias a handlers.
- [Diccionario de datos](BASE-DE-DATOS.md): 20 modelos y 40 relaciones, columnas, tipos, índices, restricciones y enumeraciones.
- [Inventario de API JSON](api-rutas.json).
- [Fuentes editables](fuentes/): Graphviz DOT y modelo relacional Mermaid.

## Diagramas

PNG para insertar en documentos; SVG para escalar o editar.

### SESEAY · Arquitectura del sistema

Vista lógica de componentes y responsabilidades.

[PNG](imagenes/01-vista-general.png) · [SVG](imagenes/01-vista-general.svg) · [Fuente DOT](fuentes/01-vista-general.dot)

![SESEAY · Arquitectura del sistema](imagenes/01-vista-general.png)

### Entorno de desarrollo · Docker Compose

Configuración del repositorio; no implica que los servicios estén ejecutándose.

[PNG](imagenes/02-docker-desarrollo.png) · [SVG](imagenes/02-docker-desarrollo.svg) · [Fuente DOT](fuentes/02-docker-desarrollo.dot)

![Entorno de desarrollo · Docker Compose](imagenes/02-docker-desarrollo.png)

### Alternativa de producción · VM con Docker

Topología disponible en docker-compose.prod.yml; despliegue no comprobado.

[PNG](imagenes/03-docker-produccion.png) · [SVG](imagenes/03-docker-produccion.svg) · [Fuente DOT](fuentes/03-docker-produccion.dot)

![Alternativa de producción · VM con Docker](imagenes/03-docker-produccion.png)

### API REST · Capas y módulos

Monolito modular Express: los grupos de rutas comparten el mismo proceso.

[PNG](imagenes/04-api-componentes.png) · [SVG](imagenes/04-api-componentes.svg) · [Fuente DOT](fuentes/04-api-componentes.dot)

![API REST · Capas y módulos](imagenes/04-api-componentes.png)

### Autenticación y sesiones

Acceso local y autorización por recurso.

[PNG](imagenes/05-autenticacion-sesiones.png) · [SVG](imagenes/05-autenticacion-sesiones.svg) · [Fuente DOT](fuentes/05-autenticacion-sesiones.dot)

![Autenticación y sesiones](imagenes/05-autenticacion-sesiones.png)

### Aprendizaje · Desde el curso hasta el certificado

Flujo funcional resumido; la API comprueba permisos y audiencia en cada operación.

[PNG](imagenes/06-aprendizaje-certificacion.png) · [SVG](imagenes/06-aprendizaje-certificacion.svg) · [Fuente DOT](fuentes/06-aprendizaje-certificacion.dot)

![Aprendizaje · Desde el curso hasta el certificado](imagenes/06-aprendizaje-certificacion.png)

### Base de datos · Modelo relacional completo

20 modelos · 40 relaciones explícitas · claves principales, únicas y foráneas.

[PNG](imagenes/07-base-datos-general.png) · [SVG](imagenes/07-base-datos-general.svg) · [Fuente DOT](fuentes/07-base-datos-general.dot)

![Base de datos · Modelo relacional completo](imagenes/07-base-datos-general.png)

### Base de datos · Identidad y control de acceso

Campos escalares completos · relaciones incluidas únicamente entre las entidades mostradas.

[PNG](imagenes/08-base-datos-identidad.png) · [SVG](imagenes/08-base-datos-identidad.svg) · [Fuente DOT](fuentes/08-base-datos-identidad.dot)

![Base de datos · Identidad y control de acceso](imagenes/08-base-datos-identidad.png)

### Base de datos · Cursos, contenido y audiencia

Referencias a User, Role, Organization y CertificateTemplate visibles como FK; relaciones en la vista general.

[PNG](imagenes/09-base-datos-contenido.png) · [SVG](imagenes/09-base-datos-contenido.svg) · [Fuente DOT](fuentes/09-base-datos-contenido.dot)

![Base de datos · Cursos, contenido y audiencia](imagenes/09-base-datos-contenido.png)

### Base de datos · Inscripciones, progreso y evaluación

Referencias externas a User, Course, Activity y Organization detalladas en la vista general.

[PNG](imagenes/10-base-datos-aprendizaje.png) · [SVG](imagenes/10-base-datos-aprendizaje.svg) · [Fuente DOT](fuentes/10-base-datos-aprendizaje.dot)

![Base de datos · Inscripciones, progreso y evaluación](imagenes/10-base-datos-aprendizaje.png)

### Base de datos · Certificados e identidad visual

Sin FK entre estas cuatro tablas · las referencias externas se muestran en el modelo general.

[PNG](imagenes/11-base-datos-certificados-marca.png) · [SVG](imagenes/11-base-datos-certificados-marca.svg) · [Fuente DOT](fuentes/11-base-datos-certificados-marca.dot)

![Base de datos · Certificados e identidad visual](imagenes/11-base-datos-certificados-marca.png)

### Validación y entrega del proyecto

Regresión automática y despliegue de referencia con Docker Compose.

[PNG](imagenes/12-operacion-y-entrega.png) · [SVG](imagenes/12-operacion-y-entrega.svg) · [Fuente DOT](fuentes/12-operacion-y-entrega.dot)

![Validación y entrega del proyecto](imagenes/12-operacion-y-entrega.png)

## Interpretación del modelo de datos

Las flechas van del padre al hijo. Cada etiqueta muestra la FK y la cardinalidad `[padres por hijo : hijos por padre]`. Por ejemplo, `[1 : 0..N]` significa que cada hijo requiere un padre y el padre admite cero o muchos hijos. `[0..1 : 0..1]` identifica una FK opcional y única. La vista general incluye todas las relaciones declaradas; los detalles por dominio incluyen las relaciones internas y conservan las FK externas como columnas.

Los detalles incluyen los campos escalares y las restricciones de tabla. El diccionario conserva valores predeterminados y onDelete. Las relaciones inversas de Prisma no son columnas. Las tablas sin FK declaradas se muestran aisladas.

## Implementación

- API modular Express con reglas en middleware, handlers y servicios.
- Contraseñas con bcrypt, JWT y sesiones revocables en PostgreSQL; los permisos se consultan en cada petición protegida.
- Archivos institucionales en PostgreSQL mediante BrandAsset.
- Producción de referencia: Caddy HTTPS → Nginx / Express; PostgreSQL en la red interna de Docker.
- CI de regresión y validación de Compose; publicación manual en servidor.
- Documentación basada en el código; no se consultaron secretos ni bases de datos en ejecución.

## Reproducir las imágenes

Desde la raíz, con Playwright y Chrome instalados:

```powershell
npm install --prefix tmp/documentation-tools --no-audit --no-fund --package-lock=false @viz-js/viz
node scripts/build-project-documentation.mjs
```

Las rutas y Prisma se extraen automáticamente. Los diagramas de componentes y flujos requieren revisión editorial cuando cambie la implementación.
