# Hábito — Fase 1 (núcleo)

Panel, gestión de hábitos (CRUD completo) y vista semanal interactiva.
Next.js App Router + TypeScript + Tailwind + SQLite embebido (`better-sqlite3`).

## Por qué SQLite embebido

No hay servidor de base de datos aparte: `better-sqlite3` abre un único
archivo (`data/habits.db`) directamente desde el proceso de Next.js.
Las Server Actions en `app/actions/habits.ts` son la única puerta de
entrada a la base de datos — los Server Components leen directo de
`lib/habits.ts`, los Client Components solo llaman a esas actions.

## Dónde desplegarlo (importante)

SQLite embebido necesita disco de escritura persistente. **Vercel no
lo tiene** — sus funciones corren en un sistema de archivos de solo
lectura (`/var/task`), solo `/tmp` es escribible y se borra en cada
cold start o despliegue nuevo. Ahí verás el error
`SQLITE_CANTOPEN`, o si usas la versión ya corregida, la app funciona
pero pierde los datos constantemente.

Opciones reales para producción:

1. **Railway, Render o Fly.io** — corren un proceso persistente (no
   serverless) y dejas un volumen montado en `/data`. Configura
   `DATABASE_PATH=/data/habits.db` como variable de entorno.
2. **Un VPS propio** (Hetzner, DigitalOcean, etc.) con `npm run build`
   + `npm run start` detrás de un proceso manager (pm2, systemd). El
   `data/habits.db` local ya funciona sin configurar nada.
3. **Seguir en Vercel** — entonces hay que dejar de ser "embebido" de
   verdad: migrar a **Turso / libSQL**, que habla el mismo SQL pero
   guarda los datos en un servidor remoto persistente. El cambio es
   solo en `lib/db.ts` (cambiar el driver), el resto del código
   (`lib/habits.ts`, las Server Actions, la UI) no se toca porque
   todo pasa por las mismas funciones.

Por defecto (`DATABASE_PATH` sin definir) usa `data/habits.db` junto
al proyecto si puede escribir ahí, y cae a `/tmp` — con advertencia
en consola — si no puede, para que la app no truene aunque los datos
no persistan.

## Instalación

```bash
npm install
npm run dev
```

Abre http://localhost:3000 — la base de datos y sus tablas se crean
automáticamente en el primer arranque (`lib/db.ts`).

## Estructura

```
app/
  page.tsx            Panel (dashboard)
  habitos/page.tsx     Gestión de hábitos
  semana/page.tsx       Vista semanal
  actions/habits.ts    Server Actions (única puerta a la DB desde el cliente)
components/           UI (server components) + los interactivos ("use client")
lib/
  db.ts               Conexión SQLite + migración de esquema
  habits.ts           Acceso a datos (CRUD)
  stats.ts            Cálculo de rachas, cumplimiento, estado
  types.ts, categories.ts, icons.ts
data/habits.db         Se crea solo — no se versiona (ver .gitignore)
```

## Qué falta (fases siguientes, cuando lo pidas)

Vista mensual (calendario), vista anual (heatmap estilo GitHub),
gamificación (XP/niveles), logros, objetivos, perfil, configuración.
El esquema de `habits` y `habit_checks` ya soporta todo esto sin
cambios estructurales — el resto son pantallas y tablas nuevas
(`achievements`, `goals`, `settings`) que se agregan cuando avancemos
a esa fase.
