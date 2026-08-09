import { z } from "zod";

const cycle_schema = z.object({
    index: z.number(),
    start_frame: z.number(),
    end_frame: z.number(),
    dwell_frames: z.number(),
    scored_frames: z.number(),
    truncated: z.boolean(),
    warmup: z.boolean(),
    peak_mold_temp_degC: z.number().nullable().optional(),
    spatial_z: z.number().nullable().optional(),
    spatial_threshold: z.number().nullable().optional(),
    level_z: z.number().nullable().optional(),
    level_threshold: z.number().nullable().optional(),
    severity_ratio: z.number().nullable().optional(),
    peak_z: z.number().nullable().optional(),
    hot_px_fullres: z.number().nullable().optional(),
    timing_flags: z.array(z.string()).default([]),
    channels: z.array(z.string()).default([]),
    verdict: z.string(),
});

const frames_schema = z.object({
    n: z.number(),
    shape: z.array(z.number()).optional(),
    fps: z.number().optional(),
    duration_s: z.number().optional(),
    threshold_degC: z.number().nullable().optional(),
    baseline_shift_degC: z.number().nullable().optional(),
    max_temp_degC: z.number().nullable().optional(),
    median_temp_degC: z.number().nullable().optional(),
});

const visualization_schema = z.object({
    format: z.string().optional(),
    encoding: z.string().optional(),
    width: z.number().optional(),
    height: z.number().optional(),
    colour_scale: z
        .object({
            channel: z.string().optional(),
            min: z.number().optional(),
            max: z.number().optional(),
            cold: z.string().optional(),
            neutral: z.string().optional(),
            hot: z.string().optional(),
        })
        .optional(),
    cycle_index: z.number().optional(),
    path: z.string().optional(),
});

const summary_schema = z.object({
    n_cycles: z.number().optional(),
    n_alert: z.number().optional(),
    n_watch: z.number().optional(),
    n_timing_flagged: z.number().optional(),
    max_spatial_z: z.number().nullable().optional(),
    max_level_z: z.number().nullable().optional(),
    max_severity_ratio: z.number().nullable().optional(),
    verdict: z.string().optional(),
});

const model_output_schema = z.object({
    status: z.string(),
    model: z
        .object({
            train_uuid: z.string().optional(),
            version: z.string().optional(),
            created_at: z.string().optional(),
        })
        .optional(),
    frames: frames_schema.optional(),
    cycles: z.array(cycle_schema).default([]),
    visualization: visualization_schema.optional(),
    summary: summary_schema.optional(),
});

export type ThermalCycle = z.infer<typeof cycle_schema>;
export type ThermalModelOutput = z.infer<typeof model_output_schema>;

export type ThermalResult = {
    models: Record<string, ThermalModelOutput>;
    frame_paths: string[];
};

export const parse_thermal_result = (_raw_result: unknown): ThermalResult | null => {
    if (_raw_result === null || typeof _raw_result !== "object" || Array.isArray(_raw_result)) return null;

    const models: Record<string, ThermalModelOutput> = {};
    let frame_paths: string[] = [];

    for (const [key, value] of Object.entries(_raw_result as Record<string, unknown>)) {
        if (key === "_images") {
            if (Array.isArray(value)) {
                frame_paths = value.filter((_item): _item is string => typeof _item === "string");
            }
            continue;
        }
        const parsed = model_output_schema.safeParse(value);
        if (parsed.success) models[key] = parsed.data;
    }

    return Object.keys(models).length > 0 ? { models, frame_paths } : null;
};

export const worst_verdict = (_output: ThermalModelOutput) =>
    _output.summary?.verdict ?? _output.cycles.at(-1)?.verdict ?? "UNKNOWN";

export const max_severity_ratio = (_output: ThermalModelOutput) =>
    _output.summary?.max_severity_ratio ?? Math.max(0, ..._output.cycles.map((_cycle) => _cycle.severity_ratio ?? 0));
