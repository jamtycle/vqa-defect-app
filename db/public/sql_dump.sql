create table ai_model
(
    id                uuid      default gen_random_uuid()    not null
        primary key,
    model_code        text                                   not null,
    model_name        text                                   not null,
    description       text                                   not null,
    created_at        timestamp default CURRENT_TIMESTAMP(0) not null,
    update_at         timestamp,
    deleted_at        timestamp,
    requires_training boolean   default false                not null,
    metadata          jsonb     default '{}'::jsonb          not null,
    default_config    jsonb     default '{}'::jsonb          not null
);

alter table ai_model
    owner to postgres;

create unique index ai_model_model_code_key
    on ai_model (model_code)
    where (deleted_at IS NULL);

grant delete, insert, references, select, trigger, truncate, update on ai_model to anon;

grant delete, insert, references, select, trigger, truncate, update on ai_model to authenticated;

grant delete, insert, references, select, trigger, truncate, update on ai_model to service_role;

create table company
(
    id           uuid      default gen_random_uuid()    not null
        primary key,
    company_name text                                   not null,
    created_at   timestamp default CURRENT_TIMESTAMP(0) not null,
    update_at    timestamp,
    deleted_at   timestamp
);

alter table company
    owner to postgres;

grant delete, insert, references, select, trigger, truncate, update on company to anon;

grant delete, insert, references, select, trigger, truncate, update on company to authenticated;

grant delete, insert, references, select, trigger, truncate, update on company to service_role;

create table company_camera
(
    id             uuid      default gen_random_uuid()    not null
        primary key,
    camera_serial  text                                   not null
        unique,
    camera_name    text                                   not null,
    enable         boolean   default true                 not null,
    directory_path text                                   not null,
    created_at     timestamp default CURRENT_TIMESTAMP(0) not null,
    update_at      timestamp,
    deleted_at     timestamp
);

alter table company_camera
    owner to postgres;

grant delete, insert, references, select, trigger, truncate, update on company_camera to anon;

grant delete, insert, references, select, trigger, truncate, update on company_camera to authenticated;

grant delete, insert, references, select, trigger, truncate, update on company_camera to service_role;

create table logs
(
    id         bigserial
        primary key,
    log_level  text  not null,
    content    jsonb not null,
    created_at timestamp default CURRENT_TIMESTAMP(0)
);

alter table logs
    owner to postgres;

grant select, update, usage on sequence logs_id_seq to anon;

grant select, update, usage on sequence logs_id_seq to authenticated;

grant select, update, usage on sequence logs_id_seq to service_role;

grant delete, insert, references, select, trigger, truncate, update on logs to anon;

grant delete, insert, references, select, trigger, truncate, update on logs to authenticated;

grant delete, insert, references, select, trigger, truncate, update on logs to service_role;

create table pipeline
(
    id         uuid      default gen_random_uuid()    not null
        primary key,
    company_id uuid                                   not null
        references company,
    name       text                                   not null,
    created_at timestamp default CURRENT_TIMESTAMP(0) not null,
    update_at  timestamp,
    deleted_at timestamp
);

alter table pipeline
    owner to postgres;

create table part
(
    id              uuid      default gen_random_uuid()    not null
        primary key,
    company_id      uuid                                   not null
        references company,
    part_name       text                                   not null,
    enable          boolean   default true,
    created_user_id uuid
        references auth.users,
    created_at      timestamp default CURRENT_TIMESTAMP(0) not null,
    update_at       timestamp,
    deleted_at      timestamp,
    config          jsonb     default '{}'::jsonb          not null,
    pipeline_id     uuid
        references pipeline
        constraint part_pipeline_id_required
            check (pipeline_id IS NOT NULL)
);

alter table part
    owner to postgres;

create table ai_model_train
(
    id                  uuid      default gen_random_uuid()    not null
        primary key,
    model_id            uuid                                   not null
        references ai_model,
    company_id          uuid                                   not null
        references company,
    model_path          text                                   not null,
    total_train_time_ms bigint                                 not null,
    model_config        jsonb                                  not null,
    created_at          timestamp default CURRENT_TIMESTAMP(0) not null,
    update_at           timestamp,
    deleted_at          timestamp,
    part_id             uuid
        references part
        constraint ai_model_train_part_id_required
            check (part_id IS NOT NULL)
);

alter table ai_model_train
    owner to postgres;

create index ai_model_train_part_id_idx
    on ai_model_train (part_id);

create index ai_model_train_part_id_model_id_idx
    on ai_model_train (part_id asc, model_id asc, created_at desc);

grant delete, insert, references, select, trigger, truncate, update on ai_model_train to anon;

grant delete, insert, references, select, trigger, truncate, update on ai_model_train to authenticated;

grant delete, insert, references, select, trigger, truncate, update on ai_model_train to service_role;

create index part_pipeline_id_idx
    on part (pipeline_id);

grant delete, insert, references, select, trigger, truncate, update on part to anon;

grant delete, insert, references, select, trigger, truncate, update on part to authenticated;

grant delete, insert, references, select, trigger, truncate, update on part to service_role;

create table embeddings
(
    id             uuid default gen_random_uuid() not null
        primary key,
    model_train_id uuid                           not null
        references ai_model_train,
    part_id        uuid                           not null
        references part,
    value          vector
);

alter table embeddings
    owner to postgres;

grant delete, insert, references, select, trigger, truncate, update on embeddings to anon;

grant delete, insert, references, select, trigger, truncate, update on embeddings to authenticated;

grant delete, insert, references, select, trigger, truncate, update on embeddings to service_role;

create table prediction_process
(
    id             uuid      default gen_random_uuid()    not null
        primary key,
    part_id        uuid                                   not null
        references part,
    name           text,
    start_datetime timestamp default CURRENT_TIMESTAMP(0) not null,
    end_datetime   timestamp,
    frequency_ms   integer   default 1000                 not null
);

alter table prediction_process
    owner to postgres;

grant delete, insert, references, select, trigger, truncate, update on prediction_process to anon;

grant delete, insert, references, select, trigger, truncate, update on prediction_process to authenticated;

grant delete, insert, references, select, trigger, truncate, update on prediction_process to service_role;

create table process_images
(
    id         bigserial
        primary key,
    process_id uuid  not null
        references prediction_process,
    image_path text  not null,
    label      text,
    raw_result jsonb not null,
    confidence numeric(8, 2),
    created_at timestamp with time zone default now()
);

alter table process_images
    owner to postgres;

grant select, update, usage on sequence process_images_id_seq to anon;

grant select, update, usage on sequence process_images_id_seq to authenticated;

grant select, update, usage on sequence process_images_id_seq to service_role;

create index process_images_process_id_created_at_idx
    on process_images (process_id asc, created_at desc);

grant delete, insert, references, select, trigger, truncate, update on process_images to anon;

grant delete, insert, references, select, trigger, truncate, update on process_images to authenticated;

grant delete, insert, references, select, trigger, truncate, update on process_images to service_role;

create table train_job
(
    id             uuid                     default gen_random_uuid() not null
        primary key,
    part_id        uuid                                               not null
        references part,
    model_id       uuid                                               not null
        references ai_model,
    sample_prefix  text,
    status         text                     default 'queued'::text    not null
        constraint train_job_status_check
            check (status = ANY (ARRAY ['queued'::text, 'running'::text, 'done'::text, 'failed'::text])),
    model_train_id uuid
        references ai_model_train,
    error          text,
    created_at     timestamp with time zone default now()             not null,
    updated_at     timestamp with time zone
);

alter table train_job
    owner to postgres;

create index train_job_part_id_idx
    on train_job (part_id);

create index train_job_status_idx
    on train_job (status);

create index train_job_created_at_idx
    on train_job (created_at desc);

grant delete, insert, references, select, trigger, truncate, update on train_job to anon;

grant delete, insert, references, select, trigger, truncate, update on train_job to authenticated;

grant delete, insert, references, select, trigger, truncate, update on train_job to service_role;

create index pipeline_company_id_idx
    on pipeline (company_id);

grant delete, insert, references, select, trigger, truncate, update on pipeline to anon;

grant delete, insert, references, select, trigger, truncate, update on pipeline to authenticated;

grant delete, insert, references, select, trigger, truncate, update on pipeline to service_role;

create table pipeline_step
(
    id          uuid  default gen_random_uuid() not null
        primary key,
    pipeline_id uuid                            not null
        references pipeline
            on delete cascade,
    model_id    uuid                            not null
        references ai_model,
    step_order  integer                         not null,
    config      jsonb default '{}'::jsonb       not null,
    unique (pipeline_id, step_order),
    unique (pipeline_id, model_id)
);

alter table pipeline_step
    owner to postgres;

create index pipeline_step_pipeline_id_idx
    on pipeline_step (pipeline_id);

grant delete, insert, references, select, trigger, truncate, update on pipeline_step to anon;

grant delete, insert, references, select, trigger, truncate, update on pipeline_step to authenticated;

grant delete, insert, references, select, trigger, truncate, update on pipeline_step to service_role;

create function rls_auto_enable() returns event_trigger
    security definer
    SET search_path = pg_catalog
    language plpgsql
as
$$
DECLARE
  cmd record;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        EXECUTE format('alter table if exists %s enable row level security', cmd.object_identity);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     ELSE
        RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     END IF;
  END LOOP;
END;
$$;

alter function rls_auto_enable() owner to postgres;

grant execute on function rls_auto_enable() to anon;

grant execute on function rls_auto_enable() to authenticated;

grant execute on function rls_auto_enable() to service_role;

