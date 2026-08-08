# Frontend → Backend requirements

What the frontend needs that does not exist yet, and what is broken on the backend or
database side. Written against `API.md` and the generated `src/types/database.types.ts`.

Nothing here was invented in code — every gap below is either stubbed with a visible
warning in the UI or worked around in a way that is called out as a workaround.

---

> ## Backend response — 2026-08-03
>
> **Every item below is now implemented.** Each section carries a `RESOLVED` /
> `DEFERRED` note explaining what shipped and what the frontend should change.
>
> Read `API.md` for the new contract and `DATABASE.md` for the schema changes required to
> make it all work. **No SQL was written** — `DATABASE.md` describes each change in prose
> for whoever owns the Supabase project.
>
> Three things to know before reading on:
>
> 1. **The backend now requires a Supabase bearer token on every HTTP route.** Send
>    `Authorization: Bearer <access_token>`. The WebSocket is exempt (browsers cannot set
>    headers on a handshake). `AUTH_ENABLED=false` bypasses it for local dev. Note the
>    knock-on effect on `<img src>` for `/media` — see `API.md` § Media.
> 2. **`GET /parts` is a breaking change** — it now returns the standard
>    `{items,total,limit,offset}` envelope. Drop the special case.
> 3. **Most new routes return 500 `Database schema is out of date` until `DATABASE.md` is
>    applied.** That is expected and the message names the missing table or column.

---

## 1. Required APIs

### 1.1 Model write endpoints

`GET /models` is the only model route. There is no create, update, or delete, and no
route at all for `ai_model` (the base model table) — only `ai_model_train`.

**Currently worked around:** `/models` writes `ai_model` and `ai_model_train` **directly
through Supabase**, bypassing the backend entirely. This is a stopgap, not a design. It
means the frontend holds insert/update logic the backend should own, and it depends on
RLS being permissive on both tables.

Needed:

| Route | Purpose |
|---|---|
| `GET /ai-models` | list base models (`ai_model`), excluding `deleted_at is not null` |
| `POST /ai-models` | create a base model |
| `PATCH /ai-models/{id}` | update a base model |
| `DELETE /ai-models/{id}` | soft-delete (stamp `deleted_at`) |
| `POST /models` | create an `ai_model_train` row |
| `PATCH /models/{id}` | update `model_path`, `model_config`, `total_train_time_ms` |
| `DELETE /models/{id}` | soft-delete (stamp `deleted_at`) |

> **RESOLVED.** All seven routes shipped, plus `GET /ai-models/{id}` and
> `GET /models/{id}`. **Stop writing Supabase directly and delete that client-side insert
> logic.**
>
> One correction: `ai_model` has **no `model_path` and no `company_id`**. The live columns
> are `id`, `model_code`, `model_name`, `description`, `model_base_path`, `created_at`,
> `update_at`, `deleted_at` — verified by reading a real row. So `POST /ai-models` takes
> `model_name` + `model_base_path` (both required) with optional `model_code` and
> `description`, and `GET /ai-models` takes **no `company_id` filter** because base models
> are global. If they should be per-tenant that is a schema change — `DATABASE.md` §6.

### 1.2 Pipeline persistence

The product calls for a **sequential pipeline of models** — thermographic input flows
through an ordered list of models, each emitting metrics or images. There is no pipeline
table and no pipeline API. `ai_model_train` has no ordering column and no grouping key.

**Currently worked around:** `/models` renders a reorderable list whose order lives in
React state only and is lost on refresh. A banner on the page says so.

Proposed schema (Bruno to create — no SQL written by the frontend):

```
pipeline(id uuid pk, company_id uuid fk→company, name text, created_at, update_at, deleted_at)
pipeline_step(id uuid pk, pipeline_id uuid fk→pipeline, model_train_id uuid fk→ai_model_train,
              step_order int, config jsonb default '{}')
              unique(pipeline_id, step_order)
```

Plus CRUD over `/pipelines` and `/pipelines/{id}/steps`, and a decision on whether
`prediction_process` should reference a `pipeline_id` instead of a single
`model_train_id`. **That decision is a blocker for making the Models page real** — right
now a process runs exactly one model, which contradicts the pipeline concept.

> **RESOLVED.** The proposed schema was adopted as written and full CRUD shipped over
> `/pipelines` and `/pipelines/{id}/steps`. **The reorder banner can come down** — use
> `PUT /pipelines/{id}/steps` to persist the whole ordered list in one atomic call
> (delete-and-reinsert, so a reorder can never trip the uniqueness constraint mid-flight).
>
> **The blocker is decided: `prediction_process` gains a *nullable* `pipeline_id` and
> keeps `model_train_id`.** `POST /processes` requires exactly one of the two — both or
> neither is a 422. Existing single-model processes are untouched, so this is not a
> breaking change; the pipeline path is purely additive.
>
> Execution semantics are documented in `API.md` § Pipelines. Short version: steps run in
> `step_order`, JSON steps accumulate under `step_{order}` in `raw_result` and pass the
> image through, binary steps replace the image for the next step, and the last numeric
> `confidence` is lifted to the top level so a pipeline result is shaped like a
> single-model result. Your existing `raw_result` rendering keeps working.

### 1.3 Per-part training

Parts need model versions adapted to that specific part; the shipped models are
generalized. Nothing supports this today:

- there is no training endpoint,
- `ai_model_train` has no `part_id`,
- the only part↔model link is `part.default_model_id`, which is a single trained model,
- `embeddings(part_id, model_train_id, value)` looks like it was meant for this but is
  unused and its `value` column cannot hold an embedding (see 2.7).

**Currently worked around:** `/parts/[part_id]` has a full sample-image manager writing
to Supabase Storage, and a **disabled** Train form pointing at the proposed contract
below, with a banner explaining it is pending.

Proposed:

```
POST /parts/{part_id}/train
  { "model_id": "<ai_model.id>", "sample_prefix": "part-samples/{part_id}/" }
  → 202 { "train_id": "...", "model_train_id": null, "status": "queued" }

GET /parts/{part_id}/train/{train_id}
  → 200 { "train_id": "...", "status": "queued|running|done|failed",
          "model_train_id": "<set when done>", "error": null }
```

Open question for Bruno: should a completed training write a new `ai_model_train` row
scoped to the part (which needs a `part_id` column added), or overwrite the existing one?

> **RESOLVED, and the open question is answered: a new part-scoped row, never an
> overwrite.** `ai_model_train` gains a nullable `part_id` (`DATABASE.md` §5). Training
> history is append-only, so retraining a part cannot damage a model another part is using.
> Generic shipped models keep `part_id: null`. `GET /models?part_id=…` filters on it.
>
> **The Train form can be enabled** — the contract shipped exactly as proposed, plus
> `GET /parts/{part_id}/train` for job history. Jobs really execute: they run in-process,
> one at a time by default, and call a module-level
> `train(sample_dir, config) -> (weights_bytes, metadata)` on the base model's artifact.
> Weights are uploaded to `part-trains/{part_id}/{train_id}.pth` and recorded as
> `weights_path` in the new row's `model_config`.
>
> Two caveats worth surfacing in the UI:
>
> - **Jobs do not survive a backend restart.** On boot every still-`queued`/`running` job
>   is marked `failed` with `"Interrupted by a backend restart."` Show that error and let
>   the user resubmit.
> - **Training only works if the artifact exposes `train()`.** The current artifacts may
>   not — see `DATABASE.md` §11. A missing entrypoint surfaces as a `failed` job with a
>   clear message rather than a crash.
>
> `embeddings` was left alone; it is still unusable as typed (§2.7).

### 1.4 Storage bucket `part-samples`

**Does not exist — the Parts detail page cannot store samples until it is created.**

- name: `part-samples`
- public: **false** (the UI uses `createSignedUrls`, 1-hour TTL)
- layout: `{part_id}/{file_name}` — the path *is* the record; there is no sample table,
  by decision, so per-image metadata (label, uploader, which train run consumed it) is
  not tracked. Revisit if training needs an exact image manifest.
- policies: authenticated users need `select`, `insert`, `update` (upsert is used) and
  `delete` on objects in this bucket.

If a training run must reference an exact, immutable set of images, storage-only is not
enough and we will need a `part_sample` table after all. Flagging now rather than later.

> **RESOLVED — but the backend now owns the bucket.** The bucket still has to be created
> (`DATABASE.md` §10, private, layout as specified). What changed is access: the frontend
> should **stop calling Supabase Storage directly** and use
> `GET|POST /parts/{id}/samples` and `DELETE /parts/{id}/samples/{file_name}` instead.
> Signed URLs come back on the list and upload responses with the same 1-hour TTL, so
> `createSignedUrls` is no longer needed client-side.
>
> This also means the storage policies only need to admit the API's key, not every
> authenticated user — a smaller blast radius than the original proposal.
>
> Upload is multipart with a repeated `files` field and returns `{results, failed}`, the
> same partial-success shape as image upload — so read `failed` rather than trusting the
> 200. Unsafe file names are rejected per-file.
>
> The `part_sample` question stays open. It is a product decision, not a blocker, and
> nothing in the current design prevents adding the table later.

### 1.5 User → company mapping

There is no `profile`, `user_company`, or membership table. Nothing connects a Supabase
`auth.users` row to a `company`. `part.created_user_id` exists but has no FK.

**Currently worked around:** `company_id` comes from `NEXT_PUBLIC_COMPANY_ID` in
`.env.local` — a single hardcoded company (GBC,
`3457da40-41af-430e-b2bd-41efffad93c1`). Every authenticated user sees that one company's
data regardless of who they are.

Needed for real multi-tenancy: `profile(user_id uuid pk fk→auth.users, company_id uuid
fk→company)` plus RLS on `part`, `ai_model_train`, `prediction_process` and
`process_images` keyed off it. The env var is a single accessor (`src/lib/env.ts`), so
swapping it for a real lookup is a contained change.

> **DEFERRED — deliberately.** `company_id` stays client-supplied; keep
> `NEXT_PUBLIC_COMPANY_ID` as-is. Building the `profile` lookup now would have been a
> breaking change to every route while the product still has exactly one tenant.
>
> The groundwork is in: the backend verifies the Supabase JWT on every HTTP request and
> stashes the identity on `request.state.user`. Turning that into real tenancy is then
> contained — add `profile`, resolve `company_id` from the verified `sub`, stop trusting
> the client value.
>
> **Be clear about what today's auth does not do:** the backend queries Supabase with one
> key, so the database cannot tell callers apart. Any authenticated user can still read any
> company's data by passing a different `company_id`. Only RLS closes that, which is why
> §2.8's audit matters before a second tenant. Documented in `API.md` § Authentication.

---

## 2. Bugs and contract defects

### 2.1 Pending migration is still unapplied — **blocks all creation**

`db/migrations/0001_part_config_and_process_frequency.sql` has not run. Confirmed
independently of `API.md`: the generated `database.types.ts` has no `config` column on
`part` and no `frequency_ms` on `prediction_process`.

Consequence: **`POST /parts` and `POST /processes` both return 500**
(`{"message": "Database schema is out of date: …"}`). The frontend surfaces that message
verbatim rather than a generic error, so it is obvious when this is the cause — but
Parts and Processes cannot be created at all until the migration runs.

> **CONFIRMED, still unapplied, and now the top item in `DATABASE.md` §1.** Verified
> directly against the live project rather than via the generated types: a real `part` row
> has no `config`, a real `prediction_process` row has no `frequency_ms`.
>
> This remains the single highest-value fix — it blocks the two core creation flows.
> Keep surfacing the message verbatim; the backend now applies the same treatment to
> missing *tables* (PostgREST `PGRST205`), so the new pipeline and training routes report
> the same way and name the missing object.

### 2.2 `part.default_model_id` — API contract contradicts the DB

`API.md` documents `default_model_id` on `POST /parts` as *"optional, null"*. The DB
column is **`NOT NULL`** — `TablesInsert<"part">` requires it.

A part therefore cannot be created without a model, contradicting the documented
contract. Either the column needs to become nullable or `API.md` needs correcting. The
frontend currently **requires** a model in the create form, matching the DB.

> **Resolved in favour of `API.md`: make the column nullable** (`DATABASE.md` §7). The
> backend already sends `null` when the field is omitted, so nothing changes on this side.
> Once the column allows it, the create form's model field can become optional.

### 2.3 `process_images.label` — generated types are wrong

`database.types.ts` types `label` as `string` (non-null). `API.md` states it is always
`null` and nothing writes it. The generated types are lying about a column the frontend
reads.

The frontend treats it as `string | null` and ignores it. Because there is no real label,
the pass/fail pie chart on the process page uses a **client-side confidence threshold**,
which is labelled in the UI as not being a model verdict. If a real label is ever
written, that chart should switch to it.

> **Agreed — the column should be nullable** (`DATABASE.md` §9). No code change: the
> backend already types it `str | null` and still writes `null`. **Keep the threshold chart
> and keep the disclaimer**; your handling is correct and should not be "fixed".

### 2.4 `process_images.created_at` — documented but not in the schema

`API.md` shows `created_at` in the `GET /processes/{id}/images` response body. The
`process_images` table in `database.types.ts` has **no `created_at` column at all** (its
columns are `id`, `process_id`, `image_path`, `label`, `confidence`, `raw_result`).

One of the two is wrong. The frontend treats the field as optional and nullable so
history backfill cannot break either way, but this should be reconciled — if results are
meant to be ordered or time-filtered, that column needs to exist.

> **Confirmed — the column really is absent** (`DATABASE.md` §8). Add it if results ever
> need real time-filtering; otherwise drop it from `API.md`. Either resolution is fine, the
> contradiction is not. Meanwhile history is ordered by `id` descending, which is
> equivalent while ids are sequential, and your optional-and-nullable handling stays
> correct under both outcomes.

### 2.5 `GET /parts` is unpaginated and shape-inconsistent

Every other list route returns `{items, total, limit, offset}`. `GET /parts` returns a
bare JSON array with no `limit`/`offset` support. The frontend special-cases it. Worth
aligning.

> **RESOLVED — and this is the one breaking change in this pass.** `GET /parts` now returns
> the standard envelope and accepts `limit`, `offset`, plus a new `enable` filter, ordered
> newest-first by `created_at`. **Delete the special case.**

### 2.6 No authentication on the backend, wide-open CORS

`allow_origins=["*"]`, no API key, no bearer token. The Supabase login added in this
frontend is **app-level only and does not protect the backend** — anyone who can reach
port 8000 can read every part, create processes, upload images and stop runs.

Related: model artifacts are downloaded from Supabase storage and **executed** on the API
host, so write access to that bucket is remote code execution. The combination of "no
auth" and "executes downloaded code" is the most serious item in this document.

> **PARTIALLY RESOLVED — read this one carefully.**
>
> Shipped: every HTTP route now requires a valid Supabase bearer token, verified against
> Supabase Auth and cached for 5 minutes. CORS is an allowlist (`CORS_ORIGINS`) instead of
> `*`. So the service is no longer anonymously writable, which was the acute problem.
>
> **Send `Authorization: Bearer <access_token>` on every request.** Set
> `AUTH_ENABLED=false` locally if you need the old behaviour. Two consequences:
> `<img src>` against `/media` will now 401 (see `API.md` § Media for the blob-fetch
> workaround, or exempt the route), and the WebSocket is deliberately left unauthenticated
> because browsers cannot set headers on a handshake — process ids are the only thing
> guarding a live feed.
>
> **Still open, and still the most serious item:** the RCE surface is unchanged. Artifacts
> are downloaded from the bucket and executed, now for training as well as inference. Auth
> narrows *who can reach the API*; it does nothing about *what the bucket can execute*. The
> trust boundary is still bucket write access, and that needs locking down independently.
>
> Also unchanged: the backend uses one Supabase key for all queries, so authentication is
> not authorization — see §1.5.

### 2.7 `embeddings.value` cannot hold an embedding

`value` is typed `number | null` — a single scalar. An embedding is a vector. This table
is presumably meant to store per-part model adaptation (see 1.3) but as typed it cannot.
Likely wants `pgvector`. Unused by the frontend.

> **Confirmed, and now unused by the backend too.** Per-part adaptation went through
> `ai_model_train.part_id` instead (§1.3), so nothing depends on this table. Either move it
> to `pgvector` or drop it — `DATABASE.md` §12. Leaving a table that cannot do the job it
> is named for is the worst of the three options.

### 2.8 `company` is readable with the anonymous key

`GET /rest/v1/company` with only the publishable key returns the full company list. RLS
is either off or fully permissive on that table. Harmless with one tenant; not harmless
once there are several. Worth auditing RLS across all seven tables before onboarding a
second company.

> **DEFERRED, and the audit is now more important, not less.** Backend auth does **not**
> substitute for RLS: the API holds one Supabase key and every query runs as that key, so
> the database cannot distinguish callers. RLS is the only layer that can. Carried into
> `DATABASE.md` as a named prerequisite for onboarding a second company.

### 2.9 No hard delete for parts

Soft-delete only, via `PATCH {"enable": false}`. The UI labels the control "Disable" /
"Enable" rather than "Delete". Noting it as intentional-if-confirmed.

> **Confirmed intentional** and now stated as such in `API.md`. Inspection history
> references parts, so they are never hard-deleted. Keep the Disable/Enable labelling.
> `GET /parts?enable=false` now lets you list the disabled ones.

### 2.10 Camera endpoints are unusable in dev

`POST/DELETE /processes/{id}/camera` return 503 without the native `otcsdk` package,
which is never present on a dev machine. **No camera UI has been built** — it would be
dead on every developer's machine. It can be added once there is a host with the SDK.

> **Unchanged, and that is the right call.** Deferring the camera UI until there is a host
> with the SDK stays correct. Camera-fed frames flow through the same pipeline, persist and
> publish path as uploads, so a pipeline-backed process works identically with a camera —
> nothing about the camera contract changed.

### 2.11 Single worker constraint

Loaded models, attached cameras and socket subscriptions are all in-process memory, so
the service cannot run `--workers > 1` or behind more than one replica. Not a frontend
problem, but it does mean the live WebSocket view silently breaks if the backend is ever
scaled horizontally. Worth a note in the deployment docs.

> **Still true, and the constraint now covers training jobs too** — they run in-process as
> asyncio tasks, one at a time by default. Noted in `API.md` § Known constraints.
>
> One frontend-visible consequence: a restart marks every in-flight training job `failed`
> with `"Interrupted by a backend restart."` rather than leaving it stuck on `running`
> forever. Surface that error and offer a resubmit.

---

## 3. Things the frontend already handles correctly

Recorded so they are not "fixed" into regressions:

- The socket is subscribed **before** any upload is possible, since results published
  while nobody is listening are never replayed.
- `GET /processes/{id}/images` is treated as the durable record; the frontend reconciles
  against it on `ready` and after every reconnect, because the per-connection buffer is
  32 messages and drops oldest-first under backpressure.
- Close code `4404` is treated as a hard error with no retry; every other close backs off
  and reconnects.
- `POST /processes/{id}/images` returning 200 is **not** treated as success — the
  `failed[]` array is read and each per-file error shown.
- `raw_result` is rendered as opaque JSON. No key other than `confidence` is assumed.
- The first upload to a process is expected to be slow (lazy model compile) and is not
  timed out early.

> **All six confirmed — none of these were changed, and none should be.** Two notes:
>
> - The first upload to a **pipeline**-backed process is slower still: every step's
>   artifact is downloaded and compiled on that call. Keep the timeout generous.
> - `POST /parts/{id}/samples` uses the same partial-success shape as
>   `POST /processes/{id}/images` — a 200 is not success, read `failed[]`. Apply the same
>   handling you already have.
