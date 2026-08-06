# Hábito — Fase 1 (núcleo)

Panel, gestión de hábitos (CRUD completo) y vista semanal interactiva.
Next.js App Router + TypeScript + Tailwind + SQLite embebido (`better-sqlite3`).

## Por qué Turso/libSQL (y no SQLite local)

Vercel corre en funciones serverless sin disco persistente — solo
`/tmp`, que además no se comparte entre instancias ni sobrevive un
cold start. Un archivo SQLite local ahí no funciona de forma confiable
(por eso veías hábitos "desaparecer": cada instancia tenía su propia
copia efímera).

Turso resuelve esto sin cambiar de paradigma: es SQLite real (mismo
SQL, mismo `lib/habits.ts`), pero el archivo vive en un servidor
persistente al que te conectas por HTTP con `@libsql/client`. Cero
disco local, cero problema de instancias aisladas.

## Configuración

1. Instala el CLI de Turso y crea la base:
   ```bash
   curl -sSfL https://get.tur.so/install.sh | bash
   turso auth login
   turso db create habito
   turso db show habito --url
   turso db tokens create habito
   ```
2. Copia `.env.example` a `.env` y pega la URL y el token ahí.
3. En Vercel: Project Settings → Environment Variables → agrega
   `TURSO_DATABASE_URL` y `TURSO_AUTH_TOKEN` (Production y Preview).
4. `npm install && npm run dev` — las tablas se crean solas en el
   primer arranque (`lib/db.ts`, función `ensureMigrated`).

No hace falta nada más: no hay `data/` que montar, no hay volumen que
configurar.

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
