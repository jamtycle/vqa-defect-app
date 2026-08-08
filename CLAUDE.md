# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

# Code style

- Use ES modules (import/export) syntax, not CommonJS (require)
- Destructure imports when possible (eg. import { foo } from 'bar')
- Use _snake_case_lowercase notation for parameters, snake_case_lowercase for variables.
- Use camelCase for React States.
- Always prefer uncontrolled inputs with forms and parse coarse with zod.

# Workflow

- Be sure to use `bun` to run commands for typecheking.
- Be sure to typecheck when you're done making a series of code changes
- Never interact with git in any circumstance, when requested, just generate commit messages.
- Please be very aware of eslint, and more with setStates inside useEffect rules.
- Please, be aware that `cat` command is an alias of `bat`
- Please, do not write comments in any cirtumstance.
- Ask questions when something is ambigous.
- Use a concrete language, don't overexplain and be as technical and direct.

# Commands

Package manager is `bun` (`bun.lock`; no npm/yarn lockfile).

```bash
bun install
bun dev                   # dev server on :3000
bun run build
bun run start
bun run lint              # eslint flat config
bun run lint src/app      # single path
bunx tsc --noEmit         # typecheck; no script defined for it
bunx prettier --write .   # no format script; prettier is a devDependency
```

No test framework is installed — no runner, config, or test files. There is no test command to run.

# Stack

- Next.js 16.2.3 / React 19.2, App Router.
- Tailwind v4 + daisyUI 5, configured entirely in `src/app/globals.css` (`@import "tailwindcss"`, `@plugin "daisyui"`). No `tailwind.config.js` exists. Themes: `light` default, `dark` on prefers-dark, `sunset`.
- `@/*` → `./src/*`.
- `.prettierrc`: 4-space, 120 width, `prettier-plugin-tailwindcss` class sorting. The leftover scaffold files (`layout.tsx`, `globals.css`) are still 2-space — follow `.prettierrc`, not them.
- `zod` is referenced in Code style but is not yet a dependency; install before use.

# State of the repo

Greenfield rewrite. `src/app/page.tsx` and `src/app/auth/login/page.tsx` are empty stubs. No root `middleware.ts`, no API layer, no components. History before `a76b687` describes the deleted `client-frontend/` app.

# Supabase

`src/utils/supabase/` exports three `createClient` factories from `@supabase/ssr`. Pick by runtime; never share an instance across them.

| File | Runtime |
|---|---|
| `client.ts` | Client Components — `createBrowserClient` |
| `server.ts` | Server Components / Route Handlers / Server Actions — takes an awaited `cookies()` store |
| `middleware.ts` | Next middleware — takes `NextRequest`, returns the `NextResponse` carrying refreshed cookies |

Env vars in `.env.local` (gitignored): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. No service-role key.

Sessions are not actually refreshed yet: no root `middleware.ts` invokes the factory, and the factory never calls `auth.getUser()`/`getClaims()`. `server.ts` swallows the `setAll` throw from Server Components — only safe once middleware refresh exists.

# Backend

Full contract in `API.md`. A **part** is the inspected object; a **process** is one inspection run of a part with a chosen `model_train_id`. Images are pushed into a running process, scored, persisted, broadcast live.

- No base-URL env var exists. Backend is `:8000` in dev, `:80` under Docker. Add a configured value; don't hardcode.
- Backend has no auth and `allow_origins=["*"]`. Supabase auth is app-level only and does not protect it.
- Generate types from `/openapi.json` — authoritative over `API.md` prose.
- Subscribe to `ws://<host>/processes/{id}/live` **before** uploading. Frames are never replayed; the 32-message per-connection buffer drops oldest-first under backpressure. Reconcile against `GET /processes/{id}/images` on connect — that is the durable record. Switch on `type` (`ready` | `result` | `stopped`), ignore unknown. Close code `4404` = process does not exist; hard error, no retry.
- Process is running iff `end_datetime === null`.
- `raw_result` is opaque model-defined JSON. Only `confidence` is understood by the backend. Render defensively — do not assume `label`, `bbox`. `label` on `process_images` is always `null`.
- Media: `` `${BASE_URL}/media/${image_path}?size=thumbnail` ``, where `image_path` is exactly `"{process_id}/{file_name}"`. Sizes `default` (50) | `thumbnail` (150) | `min` (720) | `original`. Always returns `image/avif`.
- `POST /processes/{id}/images` returns 200 even when every file failed — check the `failed` array, not just status. First upload to a process is slow (lazy model compile) and is where a bad `model_train_id` surfaces as a 500.
- Errors are `{"message": "..."}`; 422 uses FastAPI `{"detail": [...]}`. Malformed UUID → 400, valid-but-missing → 404.
- Camera endpoints return 503 without the native `otcsdk` SDK — i.e. always on dev machines. Hide that UI on 503.
- Parts soft-delete via `PATCH {"enable": false}`. No DELETE endpoint.