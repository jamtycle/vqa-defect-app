import { z } from "zod";

export const paginated = <T extends z.ZodType>(_item: T) =>
    z.object({
        items: z.array(_item),
        total: z.number(),
        limit: z.number(),
        offset: z.number(),
    });

export const part_schema = z.object({
    id: z.string(),
    company_id: z.string(),
    part_name: z.string(),
    default_model_id: z.string().nullable(),
    config: z.record(z.string(), z.unknown()).nullable().default({}),
    enable: z.boolean().nullable(),
    created_at: z.string(),
});

// Breaking change per API.md: GET /parts now returns the standard
// {items, total, limit, offset} envelope instead of a bare array.
export const part_page_schema = paginated(part_schema);

export const model_train_schema = z.object({
    id: z.string(),
    company_id: z.string(),
    model_id: z.string(),
    part_id: z.string().nullable(),
    model_path: z.string(),
    config: z.record(z.string(), z.unknown()).nullable().default({}),
    total_train_time_ms: z.number(),
    created_at: z.string(),
});

export const model_list_schema = paginated(model_train_schema);

export const ai_model_schema = z.object({
    id: z.string(),
    model_name: z.string(),
    model_code: z.string(),
    model_base_path: z.string(),
    description: z.string(),
    created_at: z.string(),
    update_at: z.string().nullable(),
    deleted_at: z.string().nullable(),
});

export const ai_model_list_schema = paginated(ai_model_schema);

export const soft_delete_schema = z.object({
    id: z.string(),
    deleted_at: z.string().nullable(),
});

export const pipeline_schema = z.object({
    id: z.string(),
    company_id: z.string(),
    name: z.string(),
    created_at: z.string(),
    update_at: z.string().nullable(),
    deleted_at: z.string().nullable(),
});

export const pipeline_list_schema = paginated(pipeline_schema);

export const pipeline_step_schema = z.object({
    id: z.string(),
    pipeline_id: z.string(),
    model_train_id: z.string(),
    step_order: z.number(),
    config: z.record(z.string(), z.unknown()).nullable().default({}),
});

export const pipeline_detail_schema = pipeline_schema.extend({
    steps: z.array(pipeline_step_schema),
});

export const process_schema = z.object({
    id: z.string(),
    part_id: z.string(),
    model_train_id: z.string().nullable(),
    pipeline_id: z.string().nullable(),
    name: z.string().nullable(),
    start_datetime: z.string(),
    end_datetime: z.string().nullable(),
    frequency_ms: z.number().nullable(),
});

export const process_list_schema = paginated(process_schema);

export const process_detail_schema = process_schema.extend({
    has_process_finished: z.boolean(),
    images_processed: z.number(),
});

export const process_stop_schema = z.object({
    process_id: z.string(),
    end_datetime: z.string(),
});

export const process_image_schema = z.object({
    id: z.number(),
    process_id: z.string(),
    image_path: z.string(),
    label: z.string().nullable().optional(),
    raw_result: z.unknown(),
    confidence: z.number().nullable(),
    created_at: z.string().nullable().optional(),
});

export const process_image_list_schema = paginated(process_image_schema);

export const upload_result_schema = z.object({
    results: z.array(
        z.object({
            file_name: z.string(),
            image_path: z.string(),
            raw_result: z.unknown(),
            confidence: z.number().nullable(),
            output_path: z.string().nullable(),
        }),
    ),
    failed: z.array(z.object({ file_name: z.string(), error: z.string() })),
});

export const sample_schema = z.object({
    file_name: z.string(),
    sample_path: z.string(),
    size: z.number().nullable(),
    content_type: z.string().nullable(),
    signed_url: z.string(),
    updated_at: z.string().nullable(),
});

export const sample_list_schema = z.object({
    items: z.array(sample_schema),
    total: z.number(),
});

export const sample_upload_schema = z.object({
    results: z.array(sample_schema),
    failed: z.array(z.object({ file_name: z.string(), error: z.string() })),
});

// DELETE /parts/{part_id}/samples/{file_name} has no documented response body shape,
// so accept whatever comes back rather than assuming a schema.
export const unknown_response_schema = z.unknown();

export const train_job_schema = z.object({
    train_id: z.string(),
    part_id: z.string(),
    model_id: z.string(),
    status: z.enum(["queued", "running", "done", "failed"]),
    model_train_id: z.string().nullable(),
    error: z.string().nullable(),
    created_at: z.string(),
    updated_at: z.string().nullable(),
});

export const train_job_list_schema = paginated(train_job_schema);

export const camera_schema = z.object({
    process_id: z.string(),
    camera_serial: z.string(),
    attached: z.boolean(),
});

export const live_frame_schema = z.discriminatedUnion("type", [
    z.object({ type: z.literal("ready"), process_id: z.string(), images_processed: z.number() }),
    z.object({
        type: z.literal("result"),
        source: z.string().nullable().default(null),
        image_path: z.string(),
        raw_result: z.unknown(),
        confidence: z.number().nullable(),
    }),
    z.object({ type: z.literal("stopped"), process_id: z.string() }),
]);

const json_object = z
    .string()
    .trim()
    .transform((_value, _ctx) => {
        if (_value === "") return {};
        try {
            const parsed: unknown = JSON.parse(_value);
            if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
                _ctx.addIssue({ code: "custom", message: "Must be a JSON object." });
                return z.NEVER;
            }
            return parsed as Record<string, unknown>;
        } catch {
            _ctx.addIssue({ code: "custom", message: "Invalid JSON." });
            return z.NEVER;
        }
    });

export const create_part_form_schema = z.object({
    part_name: z.string().trim().min(1, "Part name is required."),
    default_model_id: z.uuid("Select a model.").optional().or(z.literal("")).transform((_v) => (_v ? _v : undefined)),
    config: json_object,
});

export const update_part_form_schema = z.object({
    part_id: z.uuid(),
    part_name: z.string().trim().min(1).optional(),
    default_model_id: z.uuid().optional(),
    config: json_object.optional(),
    enable: z
        .string()
        .optional()
        .transform((_value) => (_value === undefined ? undefined : _value === "true")),
});

export const create_process_form_schema = z.object({
    part_id: z.uuid("Select a part."),
    model_train_id: z.uuid("Select a model."),
    name: z.string().trim().min(1, "Name is required."),
    start_date: z.string().trim().min(1, "Start date is required."),
    frequency_ms: z.coerce.number().int().positive().default(1000),
});

export const create_ai_model_form_schema = z.object({
    model_code: z.string().trim().min(1, "Code is required."),
    model_name: z.string().trim().min(1, "Name is required."),
    description: z.string().trim().min(1, "Description is required."),
    model_base_path: z.string().trim().min(1, "Base path is required."),
});

export const update_ai_model_form_schema = create_ai_model_form_schema.extend({ id: z.uuid() });

export const create_model_train_form_schema = z.object({
    model_id: z.uuid("Select a base model."),
    model_path: z.string().trim().min(1, "Model path is required."),
    model_config: json_object,
    total_train_time_ms: z.coerce.number().int().min(0).default(0),
});

export const update_model_train_form_schema = create_model_train_form_schema.extend({ id: z.uuid() });

export const sign_in_form_schema = z.object({
    email: z.email("Enter a valid email."),
    password: z.string().min(1, "Password is required."),
});

export type Part = z.infer<typeof part_schema>;
export type ModelTrain = z.infer<typeof model_train_schema>;
export type AiModel = z.infer<typeof ai_model_schema>;
export type Pipeline = z.infer<typeof pipeline_schema>;
export type PipelineDetail = z.infer<typeof pipeline_detail_schema>;
export type PipelineStep = z.infer<typeof pipeline_step_schema>;
export type Process = z.infer<typeof process_schema>;
export type ProcessDetail = z.infer<typeof process_detail_schema>;
export type ProcessImage = z.infer<typeof process_image_schema>;
export type UploadResult = z.infer<typeof upload_result_schema>;
export type LiveFrame = z.infer<typeof live_frame_schema>;
export type Sample = z.infer<typeof sample_schema>;
export type TrainJob = z.infer<typeof train_job_schema>;
