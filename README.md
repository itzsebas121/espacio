# Espacio

> Diseñado y desarrollado por **Sebastián Tipán · Sebas Dev**.

Tu espacio de trabajo propio.

- **Páginas** anidadas con editor de bloques (menú `/`, títulos, listas, checklists, tablas…), iconos, favoritos, duplicar y papelera con deshacer.
- **Plantillas**: notas de reunión, diario, proyecto y lista de pendientes.
- **Tareas** con tres vistas: tablero arrastrable, tabla (búsqueda, orden, edición en línea) y calendario.
- **Búsqueda** global con `Ctrl K` y **menú de clic derecho** propio (copiar, cortar, pegar, enlaces, tema). `Mayús` + clic derecho abre el del navegador.
- **Servidor MCP** (`/api/mcp`) para que asistentes de IA lean y creen tareas y páginas, con tokens en *Conexiones*.
- **Archivos** en cualquier almacenamiento compatible con S3 (Cloudflare R2, AWS S3…), opcional.
- Tema claro / oscuro / del sistema.

Stack: Next.js 16 · shadcn/ui (Base UI) · Motion · dnd-kit · BlockNote · Neon (Postgres + Neon Auth) · Drizzle · Tailwind v4.

## Desarrollo local

```bash
npm install
cp .env.example .env.local   # y rellena las variables
npm run db:migrate
npm run dev
```

Abre http://localhost:3000 y entra con Google o con tu correo.

## Base de datos y migraciones

Todo el esquema vive en `drizzle/` como SQL: tablas, relaciones, funciones y triggers.
`npm run build` aplica primero las migraciones pendientes (`scripts/migrate.mjs`), así que:

- en una **base nueva**, el primer despliegue crea todo el esquema;
- en una **existente**, solo se aplican las migraciones que falten.

Para cambiar el esquema: edita `src/db/schema.ts`, ejecuta `npm run db:generate` y sube la migración nueva.
Las funciones o triggers se añaden en migraciones propias (`npx drizzle-kit generate --custom --name nombre`).

Los usuarios los gestiona **Neon Auth** en el esquema `neon_auth`. Activa Auth en el proyecto de Neon **antes** del primer despliegue para que se creen las relaciones con los usuarios.

## Publicar (desde el repositorio)

Funciona en cualquier hosting de Next.js que construya desde Git (Vercel, Netlify, Railway, Render, un servidor propio…).

1. **Neon**: crea un proyecto, copia la cadena de conexión y, en **Auth**, pulsa *Enable Auth* y copia la Auth URL.
2. **Variables de entorno** en tu hosting: las de `.env.example`. Como mínimo `DATABASE_URL`, `NEON_AUTH_BASE_URL` y un `NEON_AUTH_COOKIE_SECRET` nuevo.
3. **Dominio de confianza**: en Neon → Auth → *Domains*, añade el dominio de producción (p. ej. `https://espacio.vercel.app`).
4. **Google**: Neon trae claves compartidas para probar. Para producción crea un *ID de cliente OAuth* (aplicación web) en Google Cloud con la URI de redirección `{NEON_AUTH_BASE_URL}/callback/google` y pégalo en Neon → Auth → Google.
5. Conecta el repositorio en el hosting. Cada push a `main` despliega y migra la base.

En Vercel: *Add New → Project → Import Git Repository*, añade las variables y despliega.

## Archivos (S3 / R2)

Rellena las variables `S3_*` y el editor permitirá subir imágenes y archivos (hasta 25 MB). El navegador sube directo al bucket, así que añade esta regla CORS al bucket (cambia el dominio):

```json
[{ "AllowedOrigins": ["http://localhost:3000", "https://TU-DOMINIO"], "AllowedMethods": ["PUT", "GET"], "AllowedHeaders": ["*"] }]
```

Sin `S3_PUBLIC_URL` el bucket es privado y los archivos se sirven con URLs firmadas solo a su dueño.

## Scripts

- `npm run dev` — servidor de desarrollo
- `npm run build` — migra la base y compila
- `npm run db:generate` — crea una migración tras cambiar `src/db/schema.ts`
- `npm run db:migrate` — aplica las migraciones pendientes
- `npm run typecheck`, `npm run lint`
