# Axiom Visual QA Defect API — Frontend Contract

Backend for industrial surface-defect inspection. A **part** is a thing being
inspected. A **process** is one inspection run of that part with a chosen trained
model. Images are pushed into a running process (by upload, or automatically by an
attached thermal camera), scored by the model, persisted, and broadcast live over a
WebSocket.

- Base URL (dev): `http://localhost:8000` — Docker: `http://localhost:80`
- Interactive docs: `GET /docs` · machine-readable schema: `GET /openapi.json`
- **Generate your types from `/openapi.json`.** Every route declares a response
  model, so the schema is authoritative and this document is the narrative.

## What works right now

Verified against the live project on 2026-08-03. Most of the schema has been applied.

| Area | State |
|---|---|
| Parts, Models, Base models, Processes, Media, WebSocket | **Working** |
| Part samples (`/parts/{id}/samples`) | **Working** — the `part-samples` bucket exists |
| Training (`/parts/{id}/train`) | **Routes working** — but see the artifact blocker below |
| Pipelines (`/pipelines`, `pipeline_id` on a process) | **500** — `pipeline` / `pipeline_step` tables not created yet |

**One blocker affects all inference and training:** the `models` storage bucket is
**empty**, so no model artifact can be downloaded. Every `POST /processes/{id}/images` will
fail at pipeline-compile time until an artifact is uploaded — and it must be a **Python
module**, not a `.pth` weights file. See [Known constraints](#known-constraints) 6–7.

## Authentication

**Every HTTP route requires a Supabase bearer token.** Send the access token from your
existing Supabase session:

```
Authorization: Bearer <supabase access_token>
```

The backend verifies it against Supabase Auth and caches the result for 5 minutes
(`AUTH_CACHE_TTL`). A missing or malformed header returns **401**
`{"message": "Missing bearer token."}`; an invalid or expired token returns **401**
`{"message": "Invalid or expired token: …"}`.

Exempt from auth: `GET /`, `/docs`, `/redoc`, `/openapi.json`, and every `OPTIONS`
preflight.

**The WebSocket is not authenticated.** Browsers cannot set an `Authorization` header on a
WebSocket handshake, so `WS /processes/{id}/live` is open to anyone holding a process id.
Treat process ids as unguessable secrets, not as public identifiers.

Set `AUTH_ENABLED=false` in your `.dev.env` to bypass auth entirely for local development.

CORS is no longer `*`. `CORS_ORIGINS` is a comma-separated allowlist (default `*`); set it
to your real frontend origins before deploying.

**401 responses carry CORS headers**, so the browser can read the body and you get a real
`{"message": …}` rather than an opaque network error. Handle 401 by refreshing the Supabase
session and retrying.

Read the token from the *current* session on each request rather than caching it at module
load — it expires, and a stale one gives you `401 Invalid or expired token`:

```ts
const { data: { session } } = await supabase.auth.getSession();

await fetch(`${BASE_URL}/parts`, {
  headers: { Authorization: `Bearer ${session?.access_token}` },
});
```

### What auth does *not* protect

The backend holds one Supabase key and every query runs as that key, so the database cannot
tell callers apart. `company_id` is still supplied by the client and is not verified
against the caller's identity — a valid token for any user can read any company's data.
Real multi-tenancy needs RLS plus a `profile` table; see `DATABASE.md`.

## Conventions

- All request and response bodies are JSON, except image upload (`multipart/form-data`)
  and image download (`image/avif`).
- Errors always have the shape `{"message": "..."}`. FastAPI request-validation
  failures (422) are the one exception and use FastAPI's `{"detail": [...]}` shape.
- Timestamps are ISO 8601 strings. `start_date` accepts a naive datetime and is
  coerced to UTC.
- List endpoints take `?limit=` (1–200, default 50) and `?offset=` (default 0), and
  return `{"items": [...], "total": <int>, "limit": <int>, "offset": <int>}`.
  `total` is the full count ignoring pagination.
- IDs are UUID strings. A syntactically invalid UUID in a path returns **400**
  `{"message": "Malformed identifier."}`; a well-formed UUID with no matching row
  returns **404**.

## Status codes

| Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Created (`POST /parts`, `POST /processes`, `POST /models`, `POST /ai-models`, `POST /pipelines`, `POST /pipelines/{id}/steps`) |
| 202 | Training job accepted and queued (`POST /parts/{id}/train`) |
| 400 | Malformed identifier, empty PATCH body, unsafe media or sample file name |
| 401 | Missing, malformed, invalid or expired bearer token |
| 404 | No such part / process / model / pipeline / train job / image |
| 409 | A camera is already attached to this process |
| 422 | Request body or query failed validation (FastAPI shape) |
| 500 | Model pipeline failed to load, IO unavailable, DB schema out of date |
| 502 | Upstream Supabase/PostgREST error, or a storage operation failed |
| 503 | PIX camera SDK not installed on this host |

---

# Typical flow

Every HTTP call below needs `Authorization: Bearer <supabase access_token>`.

```
GET  /parts?company_id=…                   pick the part to inspect
GET  /models?company_id=…                  pick a model_train_id
     …or GET /pipelines?company_id=…       pick a pipeline_id instead
POST /processes                            → { id: processId, … }
WS   /processes/{processId}/live           subscribe BEFORE sending images
POST /processes/{processId}/images         upload one or more images (scored inline)
     …or POST /processes/{processId}/camera to let a thermal camera feed it
POST /processes/{processId}/stop           finalize
GET  /processes/{processId}/images         read the full history any time
```

Subscribe to the socket before uploading — results published while nobody is
listening are not replayed. Use `GET /processes/{id}/images` to backfill.

Training a part-specific model is a separate, slower flow:

```
POST /parts/{partId}/samples               upload training images (multipart)
POST /parts/{partId}/train                 → 202 { train_id, status: "queued" }
GET  /parts/{partId}/train/{trainId}       poll until done → model_train_id
POST /processes                            start a run with that model_train_id
```

---

# Parts

### `GET /parts`
Query: `company_id`, `enable` (`true`/`false`), `limit`, `offset` — all optional.
Newest first by `created_at`.

> **Breaking change.** This route used to return a bare JSON array. It now returns the same
> `{items, total, limit, offset}` envelope as every other list route, and supports
> pagination. Frontends that special-cased `/parts` should drop that branch.

```json
{
  "items": [
    {
      "id": "0d5b9a5f-4902-4a9c-993b-b5298c9f799e",
      "company_id": "3457da40-41af-430e-b2bd-41efffad93c1",
      "part_name": "Part A",
      "default_model_id": "2517fca4-cd4b-454c-88e4-b06e3376c841",
      "config": {},
      "enable": true,
      "created_at": "2026-04-20T23:47:18"
    }
  ],
  "total": 1, "limit": 50, "offset": 0
}
```

`default_model_id` is a hint for prefilling the model picker — it is **not**
applied automatically; `POST /processes` always requires an explicit
`model_train_id` or `pipeline_id`.

`config` is a free-form JSON object of per-part inference settings (thresholds,
ROIs, whatever the model expects). At inference time it is merged **over** the
model's own `config`, so part config wins on key collisions.

### `POST /parts` → 201
```json
{
  "company_id": "…",         // required
  "part_name": "Part A",     // required
  "default_model_id": "…",   // optional, null
  "config": {}               // optional, defaults to {}
}
```
Returns the created part. `enable` is always `true` on creation.

### `GET /parts/{part_id}`
Returns one part, or 404.

### `PATCH /parts/{part_id}`
Send only the fields you want to change; all are optional:
`part_name`, `default_model_id`, `config`, `enable`.

An empty body is rejected with 400. **To disable (soft-delete) a part, send
`{"enable": false}`** — there is no separate delete endpoint. This is intentional:
inspection history references parts, so they are never hard-deleted.

---

# Part samples

Training images for a part, held in the private `part-samples` Supabase bucket under
`{part_id}/{file_name}`. The path *is* the record — there is no sample table, so per-image
metadata (label, uploader, which run consumed it) is not tracked.

**The backend owns this bucket.** Do not call Supabase Storage directly.

### `GET /parts/{part_id}/samples`
Returns every sample for the part, each with a signed URL valid for one hour.

```json
{
  "items": [
    {
      "file_name": "sample_001.jpg",
      "sample_path": "0d5b9a5f-…/sample_001.jpg",
      "size": 284119,
      "content_type": "image/jpeg",
      "signed_url": "https://…/part-samples/0d5b9a5f-…/sample_001.jpg?token=…",
      "updated_at": "2026-08-03T09:12:44"
    }
  ],
  "total": 1
}
```

Not paginated — a part's sample set is expected to be small enough to send whole.
404 if the part does not exist.

> The `part-samples` bucket exists and this route is live. Note that Supabase reports a
> *missing* bucket as an empty listing rather than an error, so `{"items": [], "total": 0}`
> means "no samples yet" and cannot be distinguished from a misconfigured bucket name.
> Uploads do fail loudly.

### `POST /parts/{part_id}/samples`
`multipart/form-data` with a repeated field named **`files`**, exactly like image upload.
Uploads are upserts — re-sending a file name replaces it.

```json
{
  "results": [
    { "file_name": "sample_001.jpg", "sample_path": "0d5b9a5f-…/sample_001.jpg",
      "size": 284119, "content_type": "image/jpeg", "signed_url": "https://…", "updated_at": null }
  ],
  "failed": [
    { "file_name": "../escape.jpg", "error": "invalid file name" }
  ]
}
```

Like image upload, this is **200 even when every file failed** — read `failed`. File names
containing `/`, `\` or `..` are rejected per-file.

### `DELETE /parts/{part_id}/samples/{file_name}`
Removes one sample. 400 for an unsafe file name, 404 for an unknown part. Deleting a name
that is not there is not an error.

---

# Training

Trains a part-specific model from that part's samples. Jobs run **in the API process**,
one at a time by default (`MAX_CONCURRENT_TRAININGS`).

The base model's artifact must expose a module-level
`train(sample_dir, config) -> (weights_bytes, metadata)`. A successful run uploads the
weights to the `models` bucket under `part-trains/{part_id}/{train_id}.pth` and inserts a
**new** `ai_model_train` row scoped to the part — existing rows are never overwritten, so
retraining is safe and history is append-only.

> The `train_job` table exists and these routes are live. A job will still fail today,
> because the `models` bucket holds no artifact to train from — expect
> `status: "failed"` with an error naming the missing object.

### `POST /parts/{part_id}/train` → 202
```json
{
  "model_id": "b8a0865e-08fd-476e-94e7-5a01a3bd78e0",   // required, an ai_model.id
  "sample_prefix": "part-samples/0d5b9a5f-…/"           // optional
}
```
```json
{
  "train_id": "b1c2d3e4-…",
  "part_id": "0d5b9a5f-…",
  "model_id": "b8a0865e-…",
  "status": "queued",
  "model_train_id": null,
  "error": null,
  "created_at": "2026-08-03T10:02:11",
  "updated_at": null
}
```

`sample_prefix` is recorded for auditing; the actual samples read are always the part's own
prefix. A prefix that does not contain `{part_id}` is rejected with 400. Returns 404 for an
unknown part or unknown base model.

### `GET /parts/{part_id}/train/{train_id}`
Poll this. `status` moves `queued` → `running` → `done` | `failed`.

```json
{
  "train_id": "b1c2d3e4-…",
  "part_id": "0d5b9a5f-…",
  "model_id": "b8a0865e-…",
  "status": "done",
  "model_train_id": "9f8e7d6c-…",
  "error": "Part 0d5b9a5f-… has no samples to train on.",
  "created_at": "2026-08-03T10:02:11",
  "updated_at": "2026-08-03T10:07:53"
}
```

`model_train_id` is null until `status` is `done`, then it is the new trained model — pass
it straight to `POST /processes`. On `failed`, `error` carries the reason.

### `GET /parts/{part_id}/train`
Job history for the part. Query: `status`, `limit`, `offset`. Standard list envelope,
newest first.

> **Jobs do not survive a restart.** They live in the worker's memory, so on boot the
> backend marks every still-`queued`/`running` job as `failed` with
> `"Interrupted by a backend restart."` A job that has been `running` across a deploy will
> come back `failed`; resubmit it.

---

# Base models

`ai_model` is the catalogue of model *architectures*; `ai_model_train` (see
[Models](#models)) holds the *trained artifacts* of those architectures. A base model is
what you point a training run at.

### `GET /ai-models`
Query: `limit`, `offset`. Soft-deleted rows excluded, newest first.

```json
{
  "items": [
    {
      "id": "b8a0865e-08fd-476e-94e7-5a01a3bd78e0",
      "model_name": "Siamese50",
      "model_code": "     ",
      "model_base_path": "/siamese50.pth",
      "description": "Siamese50",
      "created_at": "2026-04-20T23:45:57",
      "update_at": null,
      "deleted_at": null
    }
  ],
  "total": 1, "limit": 50, "offset": 0
}
```

**There is no `company_id` on `ai_model`** — base models are global, not per-tenant, and
this route takes no company filter. If they need to be scoped, that is a schema change;
see `DATABASE.md` §6.

### `POST /ai-models` → 201
```json
{
  "model_name": "Siamese50",          // required
  "model_base_path": "/siamese50.py", // required, storage key of the artifact
  "model_code": "SIA50",              // optional
  "description": "…"                  // optional
}
```

### `GET /ai-models/{ai_model_id}`
One base model, or 404.

### `PATCH /ai-models/{ai_model_id}`
Any of `model_name`, `model_base_path`, `model_code`, `description`. Empty body → 400.

### `DELETE /ai-models/{ai_model_id}`
Soft delete — stamps `deleted_at`, the row survives.
```json
{ "id": "b8a0865e-…", "deleted_at": "2026-08-03T10:15:00Z" }
```

---

# Models

### `GET /models`
Lists trained model artifacts (`ai_model_train`) available to start a process with.
Soft-deleted rows are excluded. Newest first.

Query: `company_id`, `model_id`, `part_id`, `limit`, `offset` — all optional.

```json
{
  "items": [
    {
      "id": "2517fca4-cd4b-454c-88e4-b06e3376c841",
      "company_id": "3457da40-41af-430e-b2bd-41efffad93c1",
      "model_id": "b8a0865e-08fd-476e-94e7-5a01a3bd78e0",
      "part_id": null,
      "model_path": "/siamese50.pth",
      "config": {},
      "total_train_time_ms": 0,
      "created_at": "2026-04-20T23:46:50"
    }
  ],
  "total": 1, "limit": 50, "offset": 0
}
```

`items[].id` is the `model_train_id` you pass to `POST /processes`.
`config` here is the DB's `model_config` column, renamed because `model_config` is
a reserved name in the response layer. `model_path` is an internal storage key —
the frontend never fetches it directly.

`part_id` is set only on models produced by [Training](#training) — a generic shipped model
has `part_id: null`. The column exists and `?part_id=` filters on it.

### `GET /models/{model_train_id}`
One trained model, or 404.

### `POST /models` → 201
```json
{
  "company_id": "…",        // required
  "model_id": "…",          // required, an ai_model.id
  "model_path": "…",        // required, storage key of the artifact
  "part_id": "…",           // optional, null for a generic model
  "config": {},             // optional, stored as model_config
  "total_train_time_ms": 0  // optional
}
```

### `PATCH /models/{model_train_id}`
Any of `model_path`, `config`, `total_train_time_ms`. Empty body → 400.

### `DELETE /models/{model_train_id}`
Soft delete — stamps `deleted_at`.
```json
{ "id": "2517fca4-…", "deleted_at": "2026-08-03T10:15:00Z" }
```

A soft-deleted model is excluded from `GET /models` **and** can no longer be loaded by a
process, so deleting one that a running process depends on will break its next inference.

---

# Pipelines

A pipeline is an **ordered sequence of trained models**. Thermographic input flows through
each step in `step_order`, and a process can run a whole pipeline instead of a single model.

### How a pipeline executes

Steps run in ascending `step_order`, each receiving the output of the previous one:

- A step returning **JSON** contributes its object under `step_{order}` in the final
  `raw_result` and passes the image through unchanged.
- A step returning **binary** (an annotated image, a mask) replaces the image the next step
  receives.
- The final result is the last binary output if any step produced one; otherwise the merged
  JSON, with the last numeric `confidence` lifted to the top level so it behaves exactly
  like a single-model result.

So a two-step all-JSON pipeline produces:

```json
{
  "step_0": { "confidence": 0.40, "label": "a" },
  "step_1": { "confidence": 0.91, "label": "b" },
  "confidence": 0.91
}
```

Per-step `config` is merged over the model's own `model_config`, and the part's `config` is
merged over both — part config still wins on collisions.

### `GET /pipelines`
Query: `company_id`, `limit`, `offset`. Soft-deleted excluded, newest first.
Standard list envelope of:

```json
{
  "id": "7c1d…", "company_id": "3457da40-…", "name": "Thermal QA v2",
  "created_at": "2026-08-03T09:00:00", "update_at": null, "deleted_at": null
}
```

### `POST /pipelines` → 201
```json
{ "company_id": "…", "name": "Thermal QA v2" }
```

### `GET /pipelines/{pipeline_id}`
The pipeline **with its steps**, already sorted by `step_order`:

```json
{
  "id": "7c1d…", "company_id": "3457da40-…", "name": "Thermal QA v2",
  "created_at": "2026-08-03T09:00:00", "update_at": null, "deleted_at": null,
  "steps": [
    { "id": "a1…", "pipeline_id": "7c1d…", "model_train_id": "2517fca4-…",
      "step_order": 0, "config": {} },
    { "id": "b2…", "pipeline_id": "7c1d…", "model_train_id": "9f8e7d6c-…",
      "step_order": 1, "config": { "threshold": 0.8 } }
  ]
}
```

### `PATCH /pipelines/{pipeline_id}`
`name`. Empty body → 400.

### `DELETE /pipelines/{pipeline_id}`
Soft delete — stamps `deleted_at`.

### `GET /pipelines/{pipeline_id}/steps`
Bare array of steps, ascending `step_order`. 404 for an unknown pipeline.

### `PUT /pipelines/{pipeline_id}/steps`
**Use this to save a reorder.** Replaces the entire step list atomically — every existing
step is deleted and the new set inserted in order, so a reorder can never trip the
`unique(pipeline_id, step_order)` constraint halfway through.

```json
{
  "steps": [
    { "model_train_id": "2517fca4-…", "step_order": 0, "config": {} },
    { "model_train_id": "9f8e7d6c-…", "step_order": 1, "config": { "threshold": 0.8 } }
  ]
}
```
Returns the new step list. Duplicate `step_order` values are rejected with 422. Sending
`{"steps": []}` clears the pipeline.

### `POST /pipelines/{pipeline_id}/steps` → 201
Appends one step. Body is a single step object as above. Prefer `PUT` when the frontend
already holds the whole ordered list.

### `PATCH /pipelines/{pipeline_id}/steps/{step_id}`
Any of `model_train_id`, `step_order`, `config`. Empty body → 400.

### `DELETE /pipelines/{pipeline_id}/steps/{step_id}`
Hard delete — a step is positional, so there is nothing worth soft-deleting.
```json
{ "id": "a1…", "deleted_at": null }
```

> **Every route in this section currently returns 500**
> `Database schema is out of date: Could not find the table 'public.pipeline'`. The
> `pipeline` and `pipeline_step` tables have not been created — they are the one item from
> `DATABASE.md` (§3) still outstanding, and no SQL was generated for them.
>
> `prediction_process.pipeline_id` **does** exist, so the column is ready and waiting; only
> the two tables are missing. Until they land, create processes with `model_train_id`.

---

# Processes

### `GET /processes`
Query: `part_id`, `active` (`true` = still running, `false` = finished),
`limit`, `offset`. Newest first by `start_datetime`.

```json
{
  "items": [
    {
      "id": "14407674-78b9-425a-b2ca-bb4dd499bbdf",
      "part_id": "0d5b9a5f-4902-4a9c-993b-b5298c9f799e",
      "model_train_id": "2517fca4-cd4b-454c-88e4-b06e3376c841",
      "pipeline_id": null,
      "name": "PROCESS TEST 1",
      "start_datetime": "2026-04-20T23:48:06.710000",
      "end_datetime": null,
      "frequency_ms": null
    }
  ],
  "total": 4, "limit": 50, "offset": 0
}
```

A process is **running** when `end_datetime` is `null`.

### `POST /processes` → 201
```json
{
  "part_id": "…",             // required
  "model_train_id": "…",      // exactly one of these two
  "pipeline_id": "…",         // exactly one of these two
  "name": "Line 3 morning",   // required
  "start_date": "2026-08-02T12:00:00Z",  // required, naive datetimes treated as UTC
  "frequency_ms": 1000        // optional, default 1000
}
```

**Provide exactly one of `model_train_id` or `pipeline_id`.** Sending both, or neither, is
a 422 with `"provide exactly one of model_train_id or pipeline_id"`. A `model_train_id`
process runs that single model; a `pipeline_id` process runs the pipeline's ordered steps
(see [Pipelines](#pipelines)).

Returns the created process; `id` is server-generated (any client-supplied id is
ignored). `frequency_ms` throttles an attached thermal camera — it has no effect on
manual uploads.

The model is **not** loaded here. It is downloaded and compiled lazily on the first
`POST /images` or camera attach, so expect that first call to be slow and to be
where a bad `model_train_id` or an empty pipeline surfaces. For a pipeline, *every* step's
artifact is downloaded and compiled on that first call, so it is slower still.

### `GET /processes/{process_id}`
Same fields as the list, plus:

```json
{ "...": "...", "has_process_finished": false, "images_processed": 42 }
```

### `POST /processes/{process_id}/stop`
No body.
```json
{ "process_id": "…", "end_datetime": "2026-08-02T12:34:56.000Z" }
```
Stamps `end_datetime`, releases the in-memory model, stops any attached camera, and
sends every connected socket a `stopped` frame before closing it. 404 if the
process does not exist. Stopping an already-stopped process is not an error.

### `POST /processes/{process_id}/images`
`multipart/form-data` with a repeated field named **`files`**. Accepts one or many
images in a single request; every file is stored, scored, persisted, and published
to the socket.

```
POST /processes/{id}/images
Content-Type: multipart/form-data
files=@part_001.jpg
files=@part_002.jpg
```

```json
{
  "results": [
    {
      "file_name": "part_001.jpg",
      "image_path": "14407674-…/part_001.jpg",
      "raw_result": { "confidence": 0.93, "label": "defect" },
      "confidence": 0.93,
      "output_path": null
    }
  ],
  "failed": [
    { "file_name": "broken.jpg", "error": "cannot identify image file" }
  ]
}
```

This is always **200** when the process resolves, even if every individual file
failed — check `failed`. Per-file errors (corrupt image, missing filename, no file
extension) land in `failed`; whole-request failures are 404 (unknown process) or
500 (the model artifact could not be downloaded or compiled).

`output_path` is non-null only when the model returns a rendered image (e.g. an
annotated overlay) instead of JSON; it is then also copied into
`raw_result.output_path`. Both `image_path` and `output_path` are directly usable
as media URLs — see [Media](#media).

> Uploading without inference is no longer supported. The old bulk `push` endpoint
> wrote files that produced no DB row and no socket event, so it has been removed.

### `GET /processes/{process_id}/images`
Paginated inspection history, newest first. This is how you rebuild the results view
after a page refresh or a dropped socket.

```json
{
  "items": [
    {
      "id": 1201,
      "process_id": "14407674-…",
      "image_path": "14407674-…/part_001.jpg",
      "label": null,
      "raw_result": { "confidence": 0.93 },
      "confidence": 0.93,
      "created_at": "2026-08-02T12:01:04"
    }
  ],
  "total": 42, "limit": 50, "offset": 0
}
```

404 if the process does not exist. `label` is currently always `null` — nothing
writes it yet.

### `POST /processes/{process_id}/camera`
Attaches a live Optris PIX thermal camera, which then feeds frames into this
process on its own at the process's `frequency_ms` cadence.

```json
{ "camera_serial": "21081014" }
```
```json
{ "process_id": "…", "camera_serial": "21081014", "attached": true }
```

- **503** — the `otcsdk` SDK is not installed on this host. This is the normal
  response on any dev machine; hide or disable the camera UI when you get it.
- **409** — a camera is already attached to this process.
- **404** — unknown process, or no enabled camera with that serial.

### `DELETE /processes/{process_id}/camera`
Detaches the camera without stopping the process. Returns the same shape with
`"attached": false`, or 404 if nothing was attached.

---

# WebSocket

```
ws://<host>/processes/{process_id}/live
```

Connect and listen. **The client never sends anything** — there is no handshake
frame, no subscribe message, no ping requirement. The process id is in the path.

If the process does not exist the server closes immediately with code **4404**
before accepting; treat that as a hard error, not a retry.

Every frame is a JSON object with a `type` discriminator:

**`ready`** — sent once, immediately after connect.
```json
{ "type": "ready", "process_id": "14407674-…", "images_processed": 42 }
```
Use `images_processed` to decide whether you need to backfill from
`GET /processes/{id}/images`.

**`result`** — one per scored image, from either source.
```json
{
  "type": "result",
  "source": "rgb",
  "image_path": "14407674-…/part_001.jpg",
  "raw_result": { "confidence": 0.93, "label": "defect" },
  "confidence": 0.93
}
```
`source` is `"rgb"` for uploaded images and `"thermal"` for camera frames.

**`stopped`** — the process was stopped; the server closes the socket right after.
```json
{ "type": "stopped", "process_id": "14407674-…" }
```

Switch on `type` and ignore unknown values — new types may be added.

### Delivery guarantees

- **Fan-out is per connection.** Every connected client receives every frame.
  Multiple viewers on one process is fully supported.
- **Bounded, lossy under backpressure.** Each connection has a 32-message buffer;
  if a client cannot keep up, its *oldest* undelivered messages are dropped. A slow
  viewer never stalls inference or affects other viewers.
- **Not replayed.** Anything published while you were disconnected is gone from the
  socket. `GET /processes/{id}/images` is the durable record — reconcile against it
  on reconnect.
- Reconnecting is always safe and cheap.

---

# Media

### `GET /media/{process_id}/{file_name}`
Query: `size` — one of:

| `size` | Fits within |
|---|---|
| `default` (default) | 50 × 50 |
| `thumbnail` | 150 × 150 |
| `min` | 720 × 720 |
| `original` | not resized |

Responses are **always `image/avif`**, whatever the stored format. Resizing
preserves aspect ratio.

The `image_path` you get from a socket `result`, a detect response, or the image
history is exactly `"{process_id}/{file_name}"`.

> **This route requires the bearer token like every other one, so a plain
> `<img src="${BASE_URL}/media/…">` will now 401.** A bare `<img>` tag cannot send an
> `Authorization` header. Fetch the bytes and render an object URL instead:
>
> ```js
> const res = await fetch(`${BASE_URL}/media/${imagePath}?size=thumbnail`, {
>   headers: { Authorization: `Bearer ${accessToken}` },
> });
> const src = URL.createObjectURL(await res.blob());  // revoke when unmounted
> ```
>
> If that proves too costly for grid views, the alternative is to exempt `/media` from auth
> by adding it to `PUBLIC_PATHS` in `main.py` — a deliberate trade of image privacy for
> simplicity. Flagging the choice rather than making it silently.

400 if the path segments contain `/`, `\` or `..`. 404 if the file is not on disk.

Images live on the API host's local filesystem (`./images/{process_id}/`), mounted
as a Docker volume — they are **not** in Supabase storage and are not replicated.

---

# Data model

Supabase tables sit behind this API. The frontend only ever sees them through
the shapes above, but the semantics matter:

| Table | Role |
|---|---|
| `part` | The inspected object. `config` (jsonb) holds per-part inference settings. |
| `ai_model` | The catalogue of model architectures. `model_base_path` is the artifact key. |
| `ai_model_train` | A trained model artifact. `model_config` (jsonb) is its baseline settings. |
| `pipeline` / `pipeline_step` | An ordered sequence of trained models. |
| `train_job` | One training run's lifecycle: `queued` → `running` → `done`/`failed`. |
| `prediction_process` | One inspection run. Running ⇔ `end_datetime is null`. |
| `process_images` | One scored image. `raw_result` (jsonb) + `confidence`. |
| `company_camera` | Registered Optris PIX cameras, looked up by `camera_serial`. |

Plus two Supabase storage buckets: **`models`** (model artifacts and trained weights under
`part-trains/{part_id}/`) and **`part-samples`** (private, training images per part). Both
exist. The bucket name is configurable via `SUPABASE_BUCKET`.

**All of these exist except `pipeline` and `pipeline_step`.** `DATABASE.md` is the full
schema record and `db/` holds the migrations.

**`raw_result` is opaque and model-defined.** It is whatever JSON the compiled
model emits. `confidence` is the only key the backend understands — it is lifted
out to the top level when present and numeric, and is `null` otherwise. Render
`raw_result` defensively; do not assume `label`, `bbox`, or any other key exists
without confirming what the specific model emits.

---

# Known constraints

1. **Only the pipeline tables are still missing.** `part.config`,
   `prediction_process.frequency_ms` and `pipeline_id`, `ai_model_train.part_id`,
   `process_images.created_at`, the `train_job` table and the `part-samples` bucket have all
   been applied and verified. **`pipeline` and `pipeline_step` have not**, so every
   `/pipelines` route returns 500 `{"message": "Database schema is out of date: …"}` naming
   the missing table. Everything else works. See `DATABASE.md` §3 and `db/`.
2. **Single process, single worker.** Loaded models, attached cameras, socket
   subscriptions **and training jobs** are in-process memory. The service cannot be run
   with `--workers > 1` or behind more than one replica — a socket could land on a
   worker that never sees the results. A restart drops loaded models (they reload
   on the next request), closes all sockets, and fails every in-flight training job.
3. **Auth is coarse.** A valid Supabase token is required, but the backend queries the
   database with a single key and does not check that the caller belongs to the
   `company_id` they are asking for. Any authenticated user can read any company's data
   until RLS and a `profile` table exist.
4. **The WebSocket is unauthenticated.** Process ids are the only thing protecting a live
   feed.
5. **PIX is optional.** Camera endpoints return 503 unless the native `otcsdk`
   package is installed on the host. It is not on the dev machine.
6. **Model artifacts are executed.** `ai_model_train.model_path` and
   `ai_model.model_base_path` point at Python modules in Supabase storage that the backend
   downloads and executes — for inference *and* for training. Anything able to write to
   that bucket has code execution on the API host. This is why the Docker image still
   installs `torch`/`torchvision` even though no first-party source file imports them —
   the downloaded pipelines need them at runtime.
7. **The `models` bucket is empty, so no inference can run.** `ai_model.model_base_path`
   and `ai_model_train.model_path` both point at `/siamese50.pth`, but no such object
   exists — `download_model` returns `Object not found`, so the first
   `POST /processes/{id}/images` on any process fails with 500
   `"Unable to load the model pipeline: …"`. Uploading the artifact is the last thing
   standing between this API and a working end-to-end run.

   When it is uploaded it must be a **`.py` module**, not `.pth` weights: the backend
   `exec_module`s it and expects `Model(model_path, config)` with
   `.run(bytes) -> (mime, bytes)`, plus a module-level `train(sample_dir, config)` to be
   trainable. See `DATABASE.md` §11.
8. **`label` is never populated** on `process_images`.
