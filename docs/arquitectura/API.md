# Catálogo de la API SESEAY

Extraído del código el 26 de noviembre de 2026. 86 operaciones HTTP declaradas; no es una especificación OpenAPI ni una prueba de disponibilidad.

La API usa JSON salvo archivos y redirecciones OAuth. El frontend envía cookies con `credentials: include`; el middleware también admite Bearer. Los permisos por método/ruta están en [permissions.js](../../backend/src/middleware/permissions.js); los handlers comprueban además alcance, audiencia y condiciones del recurso.

GET públicos: `/health`, `/api/settings/public`, `/api/settings/assets/:id`, `/api/certificates/verify/:certificateId` y su sufijo `/image`. Registro, login y recuperación locales son públicos con límites de intentos. Las demás operaciones requieren sesión; revisar condiciones específicas en su código.

Los cuerpos, filtros, respuestas y validaciones exactas están en cada handler; este inventario no inventa contratos a partir de los nombres.

| Método | Ruta | Implementación |
|---|---|---|
| GET | `/api/activities` | [activities.routes.js:201](../../backend/src/routes/activities.routes.js#L201) |
| POST | `/api/activities` | [activities.routes.js:230](../../backend/src/routes/activities.routes.js#L230) |
| DELETE | `/api/activities/:id` | [activities.routes.js:270](../../backend/src/routes/activities.routes.js#L270) |
| GET | `/api/activities/:id` | [activities.routes.js:216](../../backend/src/routes/activities.routes.js#L216) |
| PATCH | `/api/activities/:id` | [activities.routes.js:246](../../backend/src/routes/activities.routes.js#L246) |
| POST | `/api/auth/change-password` | [auth.routes.js:257](../../backend/src/routes/auth.routes.js#L257) |
| POST | `/api/auth/forgot-password` | [auth.routes.js:180](../../backend/src/routes/auth.routes.js#L180) |
| POST | `/api/auth/login` | [auth.routes.js:119](../../backend/src/routes/auth.routes.js#L119) |
| POST | `/api/auth/logout` | [auth.routes.js:291](../../backend/src/routes/auth.routes.js#L291) |
| GET | `/api/auth/me` | [auth.routes.js:314](../../backend/src/routes/auth.routes.js#L314) |
| PATCH | `/api/auth/me` | [auth.routes.js:318](../../backend/src/routes/auth.routes.js#L318) |
| POST | `/api/auth/register` | [auth.routes.js:59](../../backend/src/routes/auth.routes.js#L59) |
| POST | `/api/auth/reset-password` | [auth.routes.js:219](../../backend/src/routes/auth.routes.js#L219) |
| DELETE | `/api/auth/sessions` | [auth.routes.js:351](../../backend/src/routes/auth.routes.js#L351) |
| GET | `/api/auth/sessions` | [auth.routes.js:332](../../backend/src/routes/auth.routes.js#L332) |
| DELETE | `/api/auth/sessions/:id` | [auth.routes.js:369](../../backend/src/routes/auth.routes.js#L369) |
| GET | `/api/blocks` | [blocks.routes.js:22](../../backend/src/routes/blocks.routes.js#L22) |
| POST | `/api/blocks` | [blocks.routes.js:51](../../backend/src/routes/blocks.routes.js#L51) |
| DELETE | `/api/blocks/:id` | [blocks.routes.js:79](../../backend/src/routes/blocks.routes.js#L79) |
| GET | `/api/blocks/:id` | [blocks.routes.js:37](../../backend/src/routes/blocks.routes.js#L37) |
| PATCH | `/api/blocks/:id` | [blocks.routes.js:65](../../backend/src/routes/blocks.routes.js#L65) |
| GET | `/api/certificates` | [certificates.routes.js:159](../../backend/src/routes/certificates.routes.js#L159) |
| DELETE | `/api/certificates/:id` | [certificates.routes.js:208](../../backend/src/routes/certificates.routes.js#L208) |
| POST | `/api/certificates/enrollments/:id/claim` | [certificates.routes.js:176](../../backend/src/routes/certificates.routes.js#L176) |
| POST | `/api/certificates/enrollments/:id/issue` | [certificates.routes.js:192](../../backend/src/routes/certificates.routes.js#L192) |
| GET | `/api/certificates/templates` | [certificates.routes.js:96](../../backend/src/routes/certificates.routes.js#L96) |
| POST | `/api/certificates/templates` | [certificates.routes.js:115](../../backend/src/routes/certificates.routes.js#L115) |
| DELETE | `/api/certificates/templates/:id` | [certificates.routes.js:142](../../backend/src/routes/certificates.routes.js#L142) |
| PATCH | `/api/certificates/templates/:id` | [certificates.routes.js:127](../../backend/src/routes/certificates.routes.js#L127) |
| GET | `/api/certificates/templates/:id/image` | [certificates.routes.js:110](../../backend/src/routes/certificates.routes.js#L110) |
| GET | `/api/certificates/verify/:certificateId` | [certificates.routes.js:65](../../backend/src/routes/certificates.routes.js#L65) |
| GET | `/api/certificates/verify/:certificateId/image` | [certificates.routes.js:88](../../backend/src/routes/certificates.routes.js#L88) |
| GET | `/api/courses` | [courses.routes.js:114](../../backend/src/routes/courses.routes.js#L114) |
| POST | `/api/courses` | [courses.routes.js:283](../../backend/src/routes/courses.routes.js#L283) |
| DELETE | `/api/courses/:id` | [courses.routes.js:408](../../backend/src/routes/courses.routes.js#L408) |
| GET | `/api/courses/:id` | [courses.routes.js:229](../../backend/src/routes/courses.routes.js#L229) |
| PATCH | `/api/courses/:id` | [courses.routes.js:328](../../backend/src/routes/courses.routes.js#L328) |
| GET | `/api/courses/audience-options` | [courses.routes.js:191](../../backend/src/routes/courses.routes.js#L191) |
| GET | `/api/courses/catalog` | [courses.routes.js:157](../../backend/src/routes/courses.routes.js#L157) |
| GET | `/api/enrollments` | [enrollments.routes.js:17](../../backend/src/routes/enrollments.routes.js#L17) |
| POST | `/api/enrollments` | [enrollments.routes.js:44](../../backend/src/routes/enrollments.routes.js#L44) |
| DELETE | `/api/enrollments/:id` | [enrollments.routes.js:117](../../backend/src/routes/enrollments.routes.js#L117) |
| POST | `/api/enrollments/:id/reset-progress` | [enrollments.routes.js:69](../../backend/src/routes/enrollments.routes.js#L69) |
| GET | `/api/grades` | [grades.routes.js:21](../../backend/src/routes/grades.routes.js#L21) |
| PATCH | `/api/grades/attempts/:id/review` | [grades.routes.js:96](../../backend/src/routes/grades.routes.js#L96) |
| GET | `/api/grades/overview` | [grades.routes.js:39](../../backend/src/routes/grades.routes.js#L39) |
| GET | `/api/grades/pending` | [grades.routes.js:73](../../backend/src/routes/grades.routes.js#L73) |
| GET | `/api/organizations` | [organizations.routes.js:16](../../backend/src/routes/organizations.routes.js#L16) |
| POST | `/api/organizations` | [organizations.routes.js:34](../../backend/src/routes/organizations.routes.js#L34) |
| DELETE | `/api/organizations/:id` | [organizations.routes.js:68](../../backend/src/routes/organizations.routes.js#L68) |
| PATCH | `/api/organizations/:id` | [organizations.routes.js:50](../../backend/src/routes/organizations.routes.js#L50) |
| GET | `/api/progress` | [progress.routes.js:79](../../backend/src/routes/progress.routes.js#L79) |
| POST | `/api/progress/activities/:id/attempts` | [progress.routes.js:308](../../backend/src/routes/progress.routes.js#L308) |
| POST | `/api/progress/activities/:id/composite` | [progress.routes.js:249](../../backend/src/routes/progress.routes.js#L249) |
| POST | `/api/progress/activities/:id/content` | [progress.routes.js:177](../../backend/src/routes/progress.routes.js#L177) |
| POST | `/api/progress/activities/:id/module-start` | [progress.routes.js:198](../../backend/src/routes/progress.routes.js#L198) |
| POST | `/api/progress/activities/:id/playback` | [progress.routes.js:208](../../backend/src/routes/progress.routes.js#L208) |
| POST | `/api/progress/activities/:id/reading` | [progress.routes.js:154](../../backend/src/routes/progress.routes.js#L154) |
| POST | `/api/progress/activities/:id/start` | [progress.routes.js:146](../../backend/src/routes/progress.routes.js#L146) |
| POST | `/api/progress/activities/:id/video` | [progress.routes.js:222](../../backend/src/routes/progress.routes.js#L222) |
| GET | `/api/progress/courses/:id` | [progress.routes.js:94](../../backend/src/routes/progress.routes.js#L94) |
| GET | `/api/reports/overview` | [reports.routes.js:10](../../backend/src/routes/reports.routes.js#L10) |
| GET | `/api/roles` | [roles.routes.js:20](../../backend/src/routes/roles.routes.js#L20) |
| POST | `/api/roles` | [roles.routes.js:31](../../backend/src/routes/roles.routes.js#L31) |
| DELETE | `/api/roles/:id` | [roles.routes.js:53](../../backend/src/routes/roles.routes.js#L53) |
| PATCH | `/api/roles/:id` | [roles.routes.js:39](../../backend/src/routes/roles.routes.js#L39) |
| GET | `/api/roles/permissions` | [roles.routes.js:19](../../backend/src/routes/roles.routes.js#L19) |
| GET | `/api/settings` | [settings.routes.js:58](../../backend/src/routes/settings.routes.js#L58) |
| PATCH | `/api/settings` | [settings.routes.js:69](../../backend/src/routes/settings.routes.js#L69) |
| POST | `/api/settings/assets` | [settings.routes.js:46](../../backend/src/routes/settings.routes.js#L46) |
| GET | `/api/settings/assets/:id` | [settings.routes.js:29](../../backend/src/routes/settings.routes.js#L29) |
| GET | `/api/settings/public` | [settings.routes.js:22](../../backend/src/routes/settings.routes.js#L22) |
| GET | `/api/topics` | [topics.routes.js:22](../../backend/src/routes/topics.routes.js#L22) |
| POST | `/api/topics` | [topics.routes.js:55](../../backend/src/routes/topics.routes.js#L55) |
| DELETE | `/api/topics/:id` | [topics.routes.js:86](../../backend/src/routes/topics.routes.js#L86) |
| GET | `/api/topics/:id` | [topics.routes.js:41](../../backend/src/routes/topics.routes.js#L41) |
| PATCH | `/api/topics/:id` | [topics.routes.js:71](../../backend/src/routes/topics.routes.js#L71) |
| GET | `/api/users` | [users.routes.js:136](../../backend/src/routes/users.routes.js#L136) |
| DELETE | `/api/users/:id` | [users.routes.js:296](../../backend/src/routes/users.routes.js#L296) |
| GET | `/api/users/:id` | [users.routes.js:183](../../backend/src/routes/users.routes.js#L183) |
| PATCH | `/api/users/:id` | [users.routes.js:198](../../backend/src/routes/users.routes.js#L198) |
| GET | `/api/users/authorized-emails` | [users.routes.js:47](../../backend/src/routes/users.routes.js#L47) |
| POST | `/api/users/authorized-emails` | [users.routes.js:71](../../backend/src/routes/users.routes.js#L71) |
| DELETE | `/api/users/authorized-emails/:id` | [users.routes.js:121](../../backend/src/routes/users.routes.js#L121) |
| GET | `/api/users/roles` | [users.routes.js:34](../../backend/src/routes/users.routes.js#L34) |
| GET | `/health` | [app.js:27](../../backend/src/app.js#L27) |
