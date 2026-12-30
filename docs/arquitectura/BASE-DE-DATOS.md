# Diccionario de datos SESEAY

Fuente: [schema.prisma](../../backend/prisma/schema.prisma), 26 de noviembre de 2026. 20 modelos y 40 relaciones explícitas. Esquema del código; no se consultó una base de datos en ejecución.

Las listas de relaciones inversas de Prisma no son columnas. `?` indica nullable; `String[]` es un arreglo. Las anotaciones conservan los tipos nativos, valores predeterminados y restricciones del código. PostgreSQL almacena `Json` como JSONB y `Bytes` como bytea mediante Prisma.

## Role

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| id | `String` | `@id @default(uuid()) @db.Uuid` |
| name | `String` | `@unique` |
| displayName | `String` | — |
| description | `String?` | — |
| permissions | `String[]` | `@default([])` |
| scope | `String` | `@default("OWN")` |
| isSystem | `Boolean` | `@default(false)` |
| createdById | `String?` | `@db.Uuid` |
| organizationId | `String?` | `@db.Uuid` |
| createdAt | `DateTime` | `@default(now())` |
| updatedAt | `DateTime` | `@updatedAt` |

Relaciones declaradas:

| FK | Referencia | Padre por hijo | Hijos por padre | onDelete |
|---|---|---|---|---|
| createdById | User.id | 0..1 | 0..N | SetNull |
| organizationId | Organization.id | 0..1 | 0..N | SetNull |

## Organization

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| id | `String` | `@id @default(uuid()) @db.Uuid` |
| name | `String` | — |
| institutionName | `String?` | — |
| slug | `String` | `@unique` |
| createdAt | `DateTime` | `@default(now())` |
| updatedAt | `DateTime` | `@updatedAt` |

## AuthorizedEmail

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| id | `String` | `@id @default(uuid()) @db.Uuid` |
| email | `String` | `@unique` |
| roleId | `String` | `@db.Uuid` |
| organizationId | `String?` | `@db.Uuid` |
| registeredAt | `DateTime?` | — |
| createdAt | `DateTime` | `@default(now())` |
| updatedAt | `DateTime` | `@updatedAt` |

Restricciones de tabla:

- `@@index([roleId])`
- `@@index([organizationId])`
- `@@index([registeredAt])`

Relaciones declaradas:

| FK | Referencia | Padre por hijo | Hijos por padre | onDelete |
|---|---|---|---|---|
| roleId | Role.id | 1 | 0..N | predeterminado Prisma |
| organizationId | Organization.id | 0..1 | 0..N | predeterminado Prisma |

## User

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| id | `String` | `@id @default(uuid()) @db.Uuid` |
| email | `String` | `@unique` |
| passwordHash | `String` | — |
| firstName | `String` | — |
| lastName | `String` | — |
| displayName | `String?` | — |
| phone | `String?` | — |
| avatarColor | `String` | `@default("institutional")` |
| isActive | `Boolean` | `@default(true)` |
| mustChangePassword | `Boolean` | `@default(false)` |
| roleId | `String` | `@db.Uuid` |
| organizationId | `String?` | `@db.Uuid` |
| createdAt | `DateTime` | `@default(now())` |
| updatedAt | `DateTime` | `@updatedAt` |

Restricciones de tabla:

- `@@index([roleId])`
- `@@index([organizationId])`

Relaciones declaradas:

| FK | Referencia | Padre por hijo | Hijos por padre | onDelete |
|---|---|---|---|---|
| roleId | Role.id | 1 | 0..N | predeterminado Prisma |
| organizationId | Organization.id | 0..1 | 0..N | predeterminado Prisma |

## PasswordToken

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| id | `String` | `@id @default(uuid()) @db.Uuid` |
| userId | `String` | `@db.Uuid` |
| tokenHash | `String` | `@unique` |
| purpose | `PasswordTokenPurpose` | — |
| expiresAt | `DateTime` | — |
| usedAt | `DateTime?` | — |
| createdAt | `DateTime` | `@default(now())` |

Restricciones de tabla:

- `@@index([userId])`
- `@@index([expiresAt])`

Relaciones declaradas:

| FK | Referencia | Padre por hijo | Hijos por padre | onDelete |
|---|---|---|---|---|
| userId | User.id | 1 | 0..N | Cascade |

## PlatformSettings

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| id | `String` | `@id @default("global")` |
| platformName | `String` | `@default("Plataforma de aprendizaje")` |
| platformSubtitle | `String` | `@default("Academia de Servicio Público")` |
| primaryColor | `String` | `@default("#1F4E79")` |
| secondaryColor | `String` | `@default("#2D6053")` |
| accentColor | `String` | `@default("#AE792D")` |
| logoUrl | `String?` | — |
| branding | `Json` | `@default("{}")` |
| supportEmail | `String?` | — |
| maxActiveSessions | `Int` | `@default(5)` |
| passwordMinLength | `Int` | `@default(12)` |
| passwordRequireUppercase | `Boolean` | `@default(true)` |
| passwordRequireLowercase | `Boolean` | `@default(true)` |
| passwordRequireNumber | `Boolean` | `@default(true)` |
| passwordRequireSpecial | `Boolean` | `@default(true)` |
| passwordResetExpiryMinutes | `Int` | `@default(60)` |
| createdAt | `DateTime` | `@default(now())` |
| updatedAt | `DateTime` | `@updatedAt` |

## BrandAsset

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| id | `String` | `@id @default(uuid()) @db.Uuid` |
| fileName | `String` | — |
| mimeType | `String` | — |
| kind | `String` | — |
| content | `Bytes` | — |
| createdAt | `DateTime` | `@default(now())` |

## Session

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| id | `String` | `@id @default(uuid()) @db.Uuid` |
| userId | `String` | `@db.Uuid` |
| ipAddress | `String?` | — |
| userAgent | `String?` | — |
| lastSeenAt | `DateTime` | `@default(now())` |
| expiresAt | `DateTime` | — |
| revokedAt | `DateTime?` | — |
| createdAt | `DateTime` | `@default(now())` |
| updatedAt | `DateTime` | `@updatedAt` |

Restricciones de tabla:

- `@@index([userId])`
- `@@index([expiresAt])`
- `@@index([revokedAt])`

Relaciones declaradas:

| FK | Referencia | Padre por hijo | Hijos por padre | onDelete |
|---|---|---|---|---|
| userId | User.id | 1 | 0..N | Cascade |

## Course

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| id | `String` | `@id @default(uuid()) @db.Uuid` |
| title | `String` | — |
| slug | `String` | `@unique` |
| description | `String` | — |
| category | `String` | — |
| difficulty | `CourseDifficulty` | `@default(BEGINNER)` |
| durationMinutes | `Int` | — |
| passingGrade | `Float` | `@default(70)` |
| status | `CourseStatus` | `@default(DRAFT)` |
| certificateEnabled | `Boolean` | `@default(false)` |
| certificateTemplateId | `String?` | `@db.Uuid` |
| accessType | `CourseAccessType` | `@default(ROLE)` |
| accessRoleId | `String?` | `@db.Uuid` |
| accessOrganizationId | `String?` | `@db.Uuid` |
| instructorId | `String?` | `@db.Uuid` |
| organizationId | `String?` | `@db.Uuid` |
| createdAt | `DateTime` | `@default(now())` |
| updatedAt | `DateTime` | `@updatedAt` |

Restricciones de tabla:

- `@@index([instructorId])`
- `@@index([organizationId])`
- `@@index([accessRoleId])`
- `@@index([accessOrganizationId])`
- `@@index([certificateTemplateId])`
- `@@index([status])`

Relaciones declaradas:

| FK | Referencia | Padre por hijo | Hijos por padre | onDelete |
|---|---|---|---|---|
| instructorId | User.id | 0..1 | 0..N | predeterminado Prisma |
| organizationId | Organization.id | 0..1 | 0..N | predeterminado Prisma |
| accessRoleId | Role.id | 0..1 | 0..N | predeterminado Prisma |
| accessOrganizationId | Organization.id | 0..1 | 0..N | predeterminado Prisma |
| certificateTemplateId | CertificateTemplate.id | 0..1 | 0..N | SetNull |

## CourseAccessUser

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| courseId | `String` | `@db.Uuid` |
| userId | `String` | `@db.Uuid` |
| createdAt | `DateTime` | `@default(now())` |

Restricciones de tabla:

- `@@id([courseId, userId])`
- `@@index([userId])`

Relaciones declaradas:

| FK | Referencia | Padre por hijo | Hijos por padre | onDelete |
|---|---|---|---|---|
| courseId | Course.id | 1 | 0..N | Cascade |
| userId | User.id | 1 | 0..N | Cascade |

## CourseBlock

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| id | `String` | `@id @default(uuid()) @db.Uuid` |
| courseId | `String` | `@db.Uuid` |
| title | `String` | — |
| description | `String?` | — |
| order | `Int` | — |
| createdAt | `DateTime` | `@default(now())` |
| updatedAt | `DateTime` | `@updatedAt` |

Restricciones de tabla:

- `@@unique([courseId, order])`
- `@@index([courseId])`

Relaciones declaradas:

| FK | Referencia | Padre por hijo | Hijos por padre | onDelete |
|---|---|---|---|---|
| courseId | Course.id | 1 | 0..N | Cascade |

## Topic

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| id | `String` | `@id @default(uuid()) @db.Uuid` |
| blockId | `String` | `@db.Uuid` |
| title | `String` | — |
| description | `String?` | — |
| order | `Int` | — |
| createdAt | `DateTime` | `@default(now())` |
| updatedAt | `DateTime` | `@updatedAt` |

Restricciones de tabla:

- `@@unique([blockId, order])`
- `@@index([blockId])`

Relaciones declaradas:

| FK | Referencia | Padre por hijo | Hijos por padre | onDelete |
|---|---|---|---|---|
| blockId | CourseBlock.id | 1 | 0..N | Cascade |

## Activity

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| id | `String` | `@id @default(uuid()) @db.Uuid` |
| topicId | `String` | `@db.Uuid` |
| title | `String` | — |
| instructions | `String?` | — |
| type | `ActivityType` | — |
| order | `Int` | — |
| content | `Json` | `@default("{}")` |
| points | `Float` | `@default(0)` |
| minimumReadSeconds | `Int` | `@default(0)` |
| minimumWatchPercent | `Float` | `@default(80)` |
| maxAttempts | `Int?` | — |
| createdAt | `DateTime` | `@default(now())` |
| updatedAt | `DateTime` | `@updatedAt` |

Restricciones de tabla:

- `@@unique([topicId, order])`
- `@@index([topicId])`

Relaciones declaradas:

| FK | Referencia | Padre por hijo | Hijos por padre | onDelete |
|---|---|---|---|---|
| topicId | Topic.id | 1 | 0..N | Cascade |

## Enrollment

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| id | `String` | `@id @default(uuid()) @db.Uuid` |
| studentId | `String` | `@db.Uuid` |
| courseId | `String` | `@db.Uuid` |
| organizationId | `String?` | `@db.Uuid` |
| status | `EnrollmentStatus` | `@default(ACTIVE)` |
| enrolledAt | `DateTime` | `@default(now())` |
| completedAt | `DateTime?` | — |
| updatedAt | `DateTime` | `@updatedAt` |

Restricciones de tabla:

- `@@unique([studentId, courseId])`
- `@@index([courseId])`
- `@@index([organizationId])`

Relaciones declaradas:

| FK | Referencia | Padre por hijo | Hijos por padre | onDelete |
|---|---|---|---|---|
| studentId | User.id | 1 | 0..N | Cascade |
| courseId | Course.id | 1 | 0..N | Cascade |
| organizationId | Organization.id | 0..1 | 0..N | predeterminado Prisma |

## ActivityProgress

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| id | `String` | `@id @default(uuid()) @db.Uuid` |
| enrollmentId | `String` | `@db.Uuid` |
| studentId | `String` | `@db.Uuid` |
| activityId | `String` | `@db.Uuid` |
| status | `ProgressStatus` | `@default(LOCKED)` |
| startedAt | `DateTime?` | — |
| completedAt | `DateTime?` | — |
| timeSpentSeconds | `Int` | `@default(0)` |
| watchedSeconds | `Float` | `@default(0)` |
| videoDurationSeconds | `Float?` | — |
| moduleProgress | `Json` | `@default("{}")` |
| confirmed | `Boolean` | `@default(false)` |
| createdAt | `DateTime` | `@default(now())` |
| updatedAt | `DateTime` | `@updatedAt` |

Restricciones de tabla:

- `@@unique([enrollmentId, activityId])`
- `@@index([studentId])`
- `@@index([activityId])`

Relaciones declaradas:

| FK | Referencia | Padre por hijo | Hijos por padre | onDelete |
|---|---|---|---|---|
| enrollmentId | Enrollment.id | 1 | 0..N | Cascade |
| studentId | User.id | 1 | 0..N | Cascade |
| activityId | Activity.id | 1 | 0..N | Cascade |

## CourseProgress

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| id | `String` | `@id @default(uuid()) @db.Uuid` |
| enrollmentId | `String` | `@unique @db.Uuid` |
| completionPercent | `Float` | `@default(0)` |
| finalGrade | `Float?` | — |
| passed | `Boolean` | `@default(false)` |
| completedAt | `DateTime?` | — |
| createdAt | `DateTime` | `@default(now())` |
| updatedAt | `DateTime` | `@updatedAt` |

Relaciones declaradas:

| FK | Referencia | Padre por hijo | Hijos por padre | onDelete |
|---|---|---|---|---|
| enrollmentId | Enrollment.id | 1 | 0..1 | Cascade |

## ActivityAttempt

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| id | `String` | `@id @default(uuid()) @db.Uuid` |
| enrollmentId | `String` | `@db.Uuid` |
| activityId | `String` | `@db.Uuid` |
| studentId | `String` | `@db.Uuid` |
| attemptNumber | `Int` | — |
| response | `Json` | — |
| score | `Float?` | — |
| maxScore | `Float?` | — |
| feedback | `String?` | — |
| status | `AttemptStatus` | `@default(SUBMITTED)` |
| submittedAt | `DateTime` | `@default(now())` |
| gradedAt | `DateTime?` | — |
| reviewedById | `String?` | `@db.Uuid` |
| createdAt | `DateTime` | `@default(now())` |
| updatedAt | `DateTime` | `@updatedAt` |

Restricciones de tabla:

- `@@unique([enrollmentId, activityId, attemptNumber])`
- `@@index([studentId])`
- `@@index([status])`

Relaciones declaradas:

| FK | Referencia | Padre por hijo | Hijos por padre | onDelete |
|---|---|---|---|---|
| enrollmentId | Enrollment.id | 1 | 0..N | Cascade |
| activityId | Activity.id | 1 | 0..N | Cascade |
| studentId | User.id | 1 | 0..N | Cascade |
| reviewedById | User.id | 0..1 | 0..N | predeterminado Prisma |

## Grade

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| id | `String` | `@id @default(uuid()) @db.Uuid` |
| enrollmentId | `String` | `@db.Uuid` |
| studentId | `String` | `@db.Uuid` |
| courseId | `String` | `@db.Uuid` |
| activityId | `String?` | `@db.Uuid` |
| attemptId | `String?` | `@unique @db.Uuid` |
| score | `Float` | — |
| maxScore | `Float` | — |
| percentage | `Float` | — |
| isFinal | `Boolean` | `@default(false)` |
| assignedById | `String?` | `@db.Uuid` |
| createdAt | `DateTime` | `@default(now())` |
| updatedAt | `DateTime` | `@updatedAt` |

Restricciones de tabla:

- `@@index([enrollmentId])`
- `@@index([studentId])`
- `@@index([courseId])`

Relaciones declaradas:

| FK | Referencia | Padre por hijo | Hijos por padre | onDelete |
|---|---|---|---|---|
| enrollmentId | Enrollment.id | 1 | 0..N | Cascade |
| studentId | User.id | 1 | 0..N | Cascade |
| courseId | Course.id | 1 | 0..N | Cascade |
| activityId | Activity.id | 0..1 | 0..N | Cascade |
| attemptId | ActivityAttempt.id | 0..1 | 0..1 | Cascade |
| assignedById | User.id | 0..1 | 0..N | predeterminado Prisma |

## Certificate

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| id | `String` | `@id @default(uuid()) @db.Uuid` |
| enrollmentId | `String` | `@unique @db.Uuid` |
| studentId | `String` | `@db.Uuid` |
| courseId | `String` | `@db.Uuid` |
| organizationId | `String?` | `@db.Uuid` |
| certificateId | `String` | `@unique` |
| studentName | `String` | — |
| courseName | `String` | — |
| institutionName | `String` | — |
| completionDate | `DateTime` | — |
| finalGrade | `Float` | — |
| templateSnapshot | `Json?` | — |
| issuedAt | `DateTime` | `@default(now())` |
| revokedAt | `DateTime?` | — |

Relaciones declaradas:

| FK | Referencia | Padre por hijo | Hijos por padre | onDelete |
|---|---|---|---|---|
| enrollmentId | Enrollment.id | 1 | 0..1 | Cascade |
| studentId | User.id | 1 | 0..N | Cascade |
| courseId | Course.id | 1 | 0..N | Cascade |
| organizationId | Organization.id | 0..1 | 0..N | predeterminado Prisma |

## CertificateTemplate

| Columna | Tipo Prisma | Anotaciones |
|---|---|---|
| id | `String` | `@id @default(uuid()) @db.Uuid` |
| name | `String` | — |
| backgroundImage | `String` | — |
| nameX | `Float` | `@default(50)` |
| nameY | `Float` | `@default(52)` |
| nameWidth | `Float` | `@default(60)` |
| fontSize | `Int` | `@default(42)` |
| textColor | `String` | `@default("#1F2937")` |
| fontFamily | `String` | `@default("serif")` |
| qrPlacement | `Json?` | — |
| qrWhiteBackground | `Boolean` | `@default(false)` |
| pngWhiteBackground | `Boolean` | `@default(false)` |
| createdById | `String` | `@db.Uuid` |
| createdAt | `DateTime` | `@default(now())` |
| updatedAt | `DateTime` | `@updatedAt` |

Restricciones de tabla:

- `@@index([createdById])`

Relaciones declaradas:

| FK | Referencia | Padre por hijo | Hijos por padre | onDelete |
|---|---|---|---|---|
| createdById | User.id | 1 | 0..N | Cascade |

## Enumeraciones

- **CourseDifficulty**: `BEGINNER`, `INTERMEDIATE`, `ADVANCED`.
- **CourseStatus**: `DRAFT`, `PUBLISHED`, `ARCHIVED`.
- **CourseAccessType**: `ROLE`, `ORGANIZATION`, `USERS`.
- **ActivityType**: `COMPOSITE`, `YOUTUBE_VIDEO`, `READING`, `EXTERNAL_LINK`, `EMBEDDED_CONTENT`, `CASE_STUDY`, `TRUE_FALSE`, `MATCHING`, `ORDERING`, `FILL_BLANKS`, `INTERACTIVE_CONTENT`, `QUESTIONS`, `INCORRECT_SECTION`, `ASSIGNMENT`, `FINAL_EXAM`.
- **EnrollmentStatus**: `ACTIVE`, `COMPLETED`, `WITHDRAWN`.
- **ProgressStatus**: `LOCKED`, `AVAILABLE`, `IN_PROGRESS`, `PENDING_REVIEW`, `COMPLETED`.
- **AttemptStatus**: `SUBMITTED`, `PENDING_REVIEW`, `GRADED`.
- **PasswordTokenPurpose**: `PASSWORD_RESET`.

## Referencias sin clave foránea

`PlatformSettings.branding` y los campos JSON de contenido, módulos y snapshots pueden contener referencias a archivos/URLs. Estas referencias no son FK: `BrandAsset` y `PlatformSettings` no tienen relaciones Prisma declaradas. Los módulos de actividades compuestas viven dentro de `Activity.content`; no existe una tabla Module. `Certificate.templateSnapshot` conserva la plantilla emitida sin una FK hacia CertificateTemplate.
