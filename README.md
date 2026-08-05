# Hábito — Fase 1 (núcleo)

Panel, gestión de hábitos (CRUD completo) y vista semanal interactiva.
Next.js App Router + TypeScript + Tailwind + SQLite embebido (`better-sqlite3`).

## Por qué SQLite embebido

No hay servidor de base de datos aparte: `better-sqlite3` abre un único
archivo (`data/habits.db`) directamente desde el proceso de Next.js.
Las Server Actions en `app/actions/habits.ts` son la única puerta de
entrada a la base de datos — los Server Components leen directo de
`lib/habits.ts`, los Client Components solo llaman a esas actions.

Para producción en un entorno serverless (Vercel, etc.) el archivo no
persiste entre despliegues — ahí conviene montar un volumen persistente
(Fly.io, Railway, un VPS) o migrar a libSQL/Turso, que usa el mismo
dialecto SQL sin cambiar el esquema.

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
