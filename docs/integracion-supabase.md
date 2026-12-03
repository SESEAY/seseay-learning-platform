

# Guía paso a paso: conectar SESEAY a Supabase

Esta guía explica, de forma sencilla, cómo mover la base de datos del proyecto
(actualmente un contenedor Docker de PostgreSQL) a **Supabase**, y cómo
configurar el backend para que funcione contra ella.

---

## 1. Cómo está organizado el proyecto (mapa de rutas)

```
SESEAY_learning_platform/
├── .env                          ← variables de entorno (Docker, JWT, SMTP, URLs)
├── .env.example                  ← plantilla de las mismas variables
├── package.json                  ← orquestador de la raíz (npm workspaces/scripts)
├── docker-compose.prod.yml       ← despliegue con Docker (postgres + api + caddy)
├── backend/                      ← API Express (Node.js)
│   ├── package.json              ← scripts: prisma:generate / migrate / seed
│   ├── prisma/
│   │   ├── schema.prisma         ← define TODAS las tablas (datasource = postgresql)
│   │   ├── seed.js               ← crea roles, admin inicial y curso tutorial
│   │   └── migrations/           ← historial de migraciones
│   ├── src/
│   │   ├── server.js             ← arranca el servidor en PORT (por defecto 4000)
│   │   ├── config/env.js         ← valida las variables con zod (¡obligatorias!)
│   │   ├── lib/prisma.js         ← crea el cliente Prisma usando DATABASE_URL
│   │   ├── middleware/auth.js    ← autenticación con JWT (cookie)
│   │   └── routes/               ← rutas de la API montadas bajo /api
│   └── .env                      ← (si existe) variables propias del backend
├── frontend/                     ← React + Vite
│   ├── src/lib/api.js            ← lee VITE_API_URL para hablar con el backend
│   └── vercel.json               ← rewrite SPA para despliegue en Vercel
└── docs/                         ← documentación del proyecto
```

### Variables que el backend EXIGE (validadas en `backend/src/config/env.js`)

| Variable | Obligatoria | Para qué sirve |
|---|---|---|
| `DATABASE_URL` | ✅ Sí | Cadena de conexión a PostgreSQL (aquí va la de Supabase) |
| `JWT_SECRET` | ✅ Sí | Firmar tokens de sesión (mínimo 32 caracteres) |
| `JWT_EXPIRES_IN` | No (def. `7d`) | Duración de la sesión |
| `MAX_ACTIVE_SESSIONS` | No (def. `5`) | Sesiones simultáneas por usuario |
| `COOKIE_NAME` | No (def. `integrity_token`) | Nombre de la cookie de sesión |
| `COOKIE_SECURE` | No (def. `false`) | `true` en producción con HTTPS |
| `CLIENT_URL` | No (def. `localhost:3000`) | CORS: dominio del frontend |
| `PORT` | No (def. `4000`) | Puerto de la API |
| `SMTP_HOST/PORT/SECURE/USER/PASSWORD/FROM` | No | Correos de invitación y recuperación |
| `NODE_ENV` | No (def. `development`) | Entorno de ejecución |

### Variables del frontend

| Variable | Para qué sirve |
|---|---|
| `VITE_API_URL` | URL base del backend Express (ej. `https://tu-api.up.railway.app/api`). Si Vercel redirige `/api` al backend, usa `/api`; no uses el dominio de Supabase. |

### Variables SOLO para Docker local (no se usan con Supabase)

`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT` —
puedes ignorarlas cuando uses Supabase; solo alimentan el contenedor local.

---

## 2. Crear el proyecto en Supabase

1. Entra a <https://supabase.com> y crea una cuenta (o usa GitHub).
2. Pulsa **New project**.
3. Elige:
   - **Name**: `seseay-learning` (o el que prefieras).
   - **Database Password**: genera una contraseña fuerte y **guárdala** (no se vuelve a mostrar).
   - **Region**: la más cercana a tus usuarios (ej. `East US` o `South America (São Paulo)`).
4. Espera 2-3 minutos a que aprovisione el proyecto.

---

## 3. Obtener la cadena de conexión (`DATABASE_URL`)

1. En el panel de Supabase ve a **Project Settings → Database** (o **Connect** en la barra superior).
2. Busca la sección **Connection string → URI**.
3. Copia la cadena y rellena dos cosas:
   - Reemplaza `[YOUR-PASSWORD]` por la contraseña que guardaste en el paso 2.
   - Codifica caracteres especiales de la contraseña (si tiene `@`, `:`, `/`, etc. usa
     [codificación URL](https://www.urlencoder.org/): `@` → `%40`, `:` → `%3A`).

**⚠️ Usa la conexión "Session pooler" (puerto 5432), NO la directa (6543):**
Prisma necesita conexiones persistentes. Supabase te da dos variantes:

```text
# ✅ Session pooler (RECOMENDADA para Prisma), puerto 5432:
postgresql://postgres.abcdefghijklm:TU_PASSWORD@aws-0-us-east-1.pooler.supabase.com:5432/postgres?schema=public

# ❌ Transaction pooler, puerto 6543 (NO funciona bien con Prisma):
postgresql://postgres.abcdefghijklm:TU_PASSWORD@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true
```

**Importante para migraciones:** para correr `prisma migrate` Supabase recomienda una
conexión directa. Opciones:
- **Opción A (simple):** usa la cadena del pooler en puerto **5432** para todo (migrate y app). Funciona.
- **Opción B (recomendada por Supabase):** define DOS variables —
  `DATABASE_URL` (pooler 5432, para la app) y una cadena directa
  `postgresql://postgres:TU_PASSWORD@db.abcdefghijklm.supabase.co:5432/postgres`
  (solo disponible si tu IP está en **Network settings → allowed networks**, o desactivando
  temporalmente la restricción de IP) para `prisma migrate`.

---

## 4. Configurar las variables del backend

### 4.1 Para desarrollo local

Crea o edita `backend/.env` (o el `.env` de la raíz si así lo cargas):

```env
# --- Base de datos (Supabase) ---
DATABASE_URL=postgresql://postgres.abcdefghijklm:TU_PASSWORD@aws-0-us-east-1.pooler.supabase.com:5432/postgres?schema=public

# --- Seguridad ---
JWT_SECRET=cadena-aleatoria-de-mas-de-32-caracteres
JWT_EXPIRES_IN=7d
COOKIE_SECURE=false

# --- URLs locales ---
CLIENT_URL=http://localhost:3000
```

> Tip: genera un `JWT_SECRET` con `openssl rand -base64 48`.

### 4.2 Para producción (si despliegas el backend en otro lado)

Define las mismas variables en el panel de tu hosting (Render, Railway, Fly.io, VPS…):

```env
NODE_ENV=production
DATABASE_URL=<cadena del pooler de Supabase>
JWT_SECRET=<secreto largo y aleatorio>
COOKIE_SECURE=true
CLIENT_URL=https://tu-dominio.gob.mx
SMTP_HOST=<tu servidor SMTP real>
SMTP_PORT=587
SMTP_USER=<usuario>
SMTP_PASSWORD=<contraseña>
SMTP_FROM=no-reply@tudominio.gob.mx
```

En Vercel, configura `VITE_API_URL=/api` si el rewrite de `frontend/vercel.json` redirige las solicitudes al backend. Si no usas ese rewrite, configura la URL pública del backend Express, no la URL de Supabase.

---

## 5. Crear las tablas en Supabase (migrar el esquema Prisma)

El `schema.prisma` ya apunta a `env("DATABASE_URL")`, así que no hay que tocarlo.
Desde la carpeta `backend/`:

```bash
cd backend

# 1. Instalar dependencias (si no las tienes)
npm install

# 2. Generar el cliente Prisma
npm run prisma:generate

# 3. Crear las tablas en Supabase
npm run prisma:migrate          # modo desarrollo, pide un nombre de migración
#   ó, si no quieres historial de migraciones:
#   npx prisma db push

# 4. Llenar datos iniciales (roles, admin, curso tutorial)
npm run prisma:seed
```

> Si el paso 3 falla por límites de conexión del pooler, usa la cadena directa
> (Opción B del paso 3) solo para `prisma migrate`:
> ```bash
> DATABASE_URL="postgresql://postgres:TU_PASSWORD@db.TU-PROYECTO.supabase.co:5432/postgres?schema=public" npx prisma migrate deploy
> ```

---

## 6. Migrar datos existentes (opcional)

Si ya tienes datos en el PostgreSQL local de Docker y quieres conservarlos:

```bash
# 1. Exportar desde el contenedor local
docker compose -f docker-compose.prod.yml exec postgres pg_dump -U integrity integrity_learning > backup.sql

# 2. Importar en Supabase (reemplaza usuario/contraseña/host)
psql "postgresql://postgres:TU_PASSWORD@aws-0-us-east-1.pooler.supabase.com:5432/postgres" < backup.sql
```

> Si haces esto, **NO** corras `prisma migrate` después: las tablas ya existirán.
> Solo ejecuta `prisma db pull` (opcional) para verificar que el esquema coincide.

---

## 7. Probar que todo funciona

```bash
cd backend
npm run start           # o: node src/server.js
```

Si arranca sin el error `Invalid environment configuration`, la conexión con
Supabase es correcta. Prueba el login con el admin del seed
(`INITIAL_ADMIN_EMAIL` / `INITIAL_ADMIN_PASSWORD` de tu `.env`).

También puedes verificar las tablas en el panel de Supabase: **Table Editor**.

---

## 8. Errores comunes y cómo resolverlos

| Error | Causa | Solución |
|---|---|---|
| `Invalid environment configuration` | Falta `DATABASE_URL` o `JWT_SECRET` (o `JWT_SECRET` < 32 caracteres) | Completa las variables en `backend/.env` |
| `P1001: Can't reach database server` | Contraseña mal, host mal, o IP bloqueada | Verifica la cadena; en Supabase revisa **Network settings** y agrega tu IP |
| `Authentication failed` / `P1010` | Contraseña con caracteres especiales sin codificar | Codifica la contraseña (`@` → `%40`, etc.) |
| `P2024: Timed out fetching connection` | Usas el pooler de transacciones (6543) | Usa el pooler de sesiones (puerto **5432**) |
| Migraciones muy lentas o colgadas | Muchas conexiones por el pooler | Usa la cadena directa solo para `prisma migrate` |
| CORS bloqueado en el frontend | `CLIENT_URL` no coincide con tu dominio | Pon en `CLIENT_URL` la URL exacta del frontend |

---

## 9. Checklist final

- [ ] Proyecto creado en Supabase y contraseña guardada
- [ ] `DATABASE_URL` con pooler **puerto 5432** y contraseña codificada
- [ ] `JWT_SECRET` de más de 32 caracteres
- [ ] `npx prisma migrate deploy` ejecutado sin errores
- [ ] `npm run prisma:seed` ejecutado (admin + curso tutorial creados)
- [ ] Backend arranca y login funciona
- [ ] `CLIENT_URL` / `VITE_API_URL` apuntan a los dominios correctos
- [ ] (Producción) `COOKIE_SECURE=true`, SMTP real configurado
