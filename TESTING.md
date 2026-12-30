# Estrategia y catálogo de pruebas

Las pruebas se dividen en tres capas. Todas tienen nombres descriptivos en español y cada ejecución deja un registro en `test-results/test-history.jsonl`, además del archivo de salida más reciente por suite. `npm run test:report` genera el resumen `test-results/TEST-HISTORY.md`.

## Pruebas unitarias

Archivo | Caso | Qué comprueba
---|---|---
`tests/unit/platform-settings.test.js` | Contraseña válida | Una contraseña conforme a la política no produce errores.
`tests/unit/platform-settings.test.js` | Contraseña inválida | Se reportan simultáneamente longitud, mayúscula, número y carácter especial faltantes.
`tests/unit/platform-settings.test.js` | Configuración pública | La marca es pública, pero los límites internos de sesiones y recuperación no se filtran.
`tests/unit/roles.test.js` | Administrador permitido | El rol administrador puede continuar una operación protegida.
`tests/unit/roles.test.js` | Estudiante rechazado | Un estudiante recibe 403 ante una operación administrativa.
`tests/unit/roles.test.js` | Sesión ausente | Una petición sin persona autenticada recibe 401.
`tests/unit/certificate-issuance.test.js` | Curso completo con plantilla | La finalización del curso habilita que la persona reclame el certificado.
`tests/unit/certificate-issuance.test.js` | Curso incompleto | Una persona que aún no termina no recibe certificado.
`tests/unit/certificate-issuance.test.js` | Curso sin plantilla | Un curso configurado sin certificado nunca lo emite.
`tests/unit/certificate-issuance.test.js` | Copia visual | La emisión conserva el fondo, posición y estilo del nombre para futuras vistas.
`tests/unit/certificate-preview.test.js` | Escala del texto | El tamaño del nombre se expresa como proporción del certificado para verse igual en editor, miniatura y emisión.

## Pruebas de API con Supertest

Archivo | Caso | Qué comprueba
---|---|---
`tests/api/settings.api.test.js` | Salud del servicio | Express responde con el contrato esperado.
`tests/api/settings.api.test.js` | Marca pública | La configuración visual pública se obtiene sin sesión y omite datos internos.
`tests/api/settings.api.test.js` | Configuración sin sesión | El endpoint administrativo devuelve 401.
`tests/api/settings.api.test.js` | Configuración como estudiante | El endpoint administrativo devuelve 403.
`tests/api/settings.api.test.js` | Lectura como administrador | El administrador obtiene la configuración completa.
`tests/api/settings.api.test.js` | Escritura como estudiante | Un estudiante no puede cambiar los colores.
`tests/api/settings.api.test.js` | Datos inválidos | Un administrador tampoco puede guardar un color inválido.
`tests/api/settings.api.test.js` | Escritura como administrador | Una actualización válida se acepta y devuelve el valor persistido.
`tests/api/settings.api.test.js` | Calificaciones sin sesión | El resumen de calificaciones devuelve 401 sin autenticación.
`tests/api/settings.api.test.js` | Calificaciones como estudiante | El resumen limita la consulta a las inscripciones del estudiante autenticado.
`tests/api/settings.api.test.js` | Plantillas como estudiante | Un estudiante recibe 403 al intentar abrir el diseñador de certificados.
`tests/api/settings.api.test.js` | Plantillas como administrador | Un administrador puede consultar las plantillas disponibles.
`tests/api/settings.api.test.js` | Imagen de plantilla inválida | La API rechaza fondos que no sean imágenes embebidas permitidas.
`tests/api/settings.api.test.js` | Creación de plantilla | Guarda el diseño sin asociarlo a ningún curso.
`tests/api/settings.api.test.js` | Curso sin certificado | Permite crear un curso sin seleccionar plantilla y mantiene deshabilitada la emisión.
`tests/api/settings.api.test.js` | Curso con certificado | Seleccionar una plantilla la asocia al curso y habilita la emisión.

La suite usa dependencias controladas en memoria: no modifica la base de datos de desarrollo.

## Pruebas E2E con Playwright

Archivo | Caso | Qué comprueba
---|---|---
`tests/e2e/platform.spec.js` | Acceso en español | Los textos principales de autenticación están traducidos.
`tests/e2e/platform.spec.js` | Ruta protegida sin sesión | Una persona anónima no puede abrir Configuración y es redirigida.
`tests/e2e/platform.spec.js` | Administrador autorizado | El acceso funciona y muestra colores, logo y guardado de marca.
`tests/e2e/platform.spec.js` | Explorador de calificaciones | Permite alternar agrupación por curso/estudiante y abrir el detalle de una fila.
`tests/e2e/platform.spec.js` | Certificados opcionales por curso | Un administrador crea una plantilla, la asigna a un curso, restaura la configuración previa y elimina la plantilla temporal.

Antes de E2E, la plataforma debe estar disponible en `http://localhost:3000`. Se puede cambiar con `E2E_BASE_URL`; las credenciales se configuran con `E2E_ADMIN_EMAIL` y `E2E_ADMIN_PASSWORD`.

## Comandos

```bash
npm run test:unit
npm run test:api
npm run test:e2e
npm run test:all
npm run test:report
```

## GitHub Actions y protección de main

El recorrido académico envía dos entregas simultáneas por actividad, comprueba que un revisor de otra organización no puede ver ni calificar la entrega y vence la sesión en PostgreSQL para volver a presentar la cookie original. Para ejecutarlo localmente, configura `DATABASE_URL` con la misma base desechable que usa la API. La prueba solo vence la sesión de la cuenta que acaba de crear.

El workflow Regresión se ejecuta en pushes a ramas distintas de main y en PR hacia main. Cada navegador recibe su propia base temporal y su propio buzón Mailpit. La suite aplica migraciones, arranca el frontend compilado y la API, y conserva los reportes y las trazas como artefactos.

Abre una PR para registrar los tres checks. En la regla de protección de main, exige pull requests y selecciona los checks Regresión (chromium), Regresión (firefox) y Regresión (webkit). Verifica los nombres tal como aparecen en la primera ejecución y exige que la rama esté al día antes de integrar. Restringe los permisos de bypass si el bloqueo debe aplicarse también a administradores.

Para ejecutar E2E localmente, usa un entorno desechable con PostgreSQL y Mailpit. Configura E2E_ADMIN_EMAIL y E2E_ADMIN_PASSWORD con las credenciales del seed y E2E_MAILPIT_URL si el buzón no está en http://localhost:8025. El recorrido académico deja registros en la base temporal, que CI descarta al finalizar.

El check **Despliegue Docker HTTPS** construye y arranca el Compose de producción en GitHub Actions con datos temporales. Chromium verifica el acceso por Caddy, la cookie segura y la recarga de una ruta protegida. Caddy usa su CA local para localhost y Playwright acepta ese certificado de prueba. Cuando aparezca el check en la PR, agrégalo a la lista de checks requeridos de main.

La suite de autorización inventaría los routers de Express y comprueba el acceso anónimo y el rechazo con un rol sin permisos. Usa un proceso de API separado en CI para aislar los límites de solicitudes. Los casos permitidos y de alcance por recurso siguen en las pruebas funcionales.

## SonarQube local

Desde la raíz del repositorio, inicia la instancia con Docker Desktop:

```powershell
docker compose -p seseay-sonar -f docker-compose.sonar.yml up -d
```

Abre http://localhost:9000, inicia sesión con las credenciales iniciales admin/admin y cambia la contraseña. Crea un token de análisis desde tu cuenta. La instancia usa almacenamiento local separado y escucha solo en 127.0.0.1.

Con Node 22 o posterior, instala las dependencias de la raíz, backend y frontend, y genera Prisma antes de medir. Genera los reportes desde la raíz:

```powershell
npm run coverage:sonar
```

Los reportes incluyen las pruebas unitarias del backend, las unitarias de Vitest y las pruebas de API con Supertest. El job de Chromium conserva ambos LCOV como artefactos. SonarQube analiza también los archivos de código fuente que no aparecen en esos reportes. Para medir las líneas ejecutadas durante los E2E se requiere instrumentación adicional.

Una vez que SONAR_TOKEN esté cargado en el entorno de PowerShell, ejecuta desde la raíz:

```powershell
docker run --rm --network seseay-sonar_default -e SONAR_HOST_URL=http://sonar:9000 -e SONAR_TOKEN --mount "type=bind,source=$($PWD.Path),target=/usr/src" sonarsource/sonar-scanner-cli:latest
```

Consulta el proyecto SESEAY en SonarQube. El token debe mantenerse fuera del repositorio.
