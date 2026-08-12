import { z } from "zod";
import { normalize_verdict, roll_up_verdict, severity_pct, verdict_rank, type Verdict } from "@/lib/verdict";
import { model_confidence, type ModelConfidence } from "@/lib/confidence";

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

const metric_block_schema = z.object({
    distance: z.number().nullable().optional(),
    threshold: z.number().nullable().optional(),
    verdict: z.string().nullable().optional(),
});

const boundary_block_schema = metric_block_schema.extend({
    eps: z.number().nullable().optional(),
    min_samples: z.number().nullable().optional(),
});

const svdd_result_item_schema = z.object({
    status: z.string(),
    model: z
        .object({
            train_uuid: z.string().nullable().optional(),
            version: z.string().optional(),
            created_at: z.string().nullable().optional(),
        })
        .optional(),
    image: z.object({ height: z.number().optional(), width: z.number().optional() }).optional(),
    metrics: z
        .object({
            svdd: metric_block_schema.nullable().optional(),
            boundary: boundary_block_schema.nullable().optional(),
            reference: z.unknown().nullable().optional(),
        })
        .optional(),
    verdict: z.string().nullable().optional(),
});

const svdd_output_schema = z.object({
    status: z.string(),
    results: z.array(svdd_result_item_schema),
});

export type ThermalCycle = z.infer<typeof cycle_schema>;
export type ThermalModelOutput = z.infer<typeof model_output_schema>;
export type SvddResultItem = z.infer<typeof svdd_result_item_schema>;
export type SvddOutput = z.infer<typeof svdd_output_schema>;

export type ThermalResult = {
    models: Record<string, ThermalModelOutput>;
    svdd: Record<string, SvddOutput>;
    frame_paths: string[];
};

const is_svdd_shaped = (_value: unknown): _value is { results: unknown[] } =>
    typeof _value === "object" && _value !== null && Array.isArray((_value as Record<string, unknown>).results);

export const parse_thermal_result = (_raw_result: unknown): ThermalResult | null => {
    if (_raw_result === null || typeof _raw_result !== "object" || Array.isArray(_raw_result)) return null;

    const models: Record<string, ThermalModelOutput> = {};
    const svdd: Record<string, SvddOutput> = {};
    let frame_paths: string[] = [];

    for (const [key, value] of Object.entries(_raw_result as Record<string, unknown>)) {
        if (key === "_images") {
            if (Array.isArray(value)) {
                frame_paths = value.filter((_item): _item is string => typeof _item === "string");
            }
            continue;
        }

        if (is_svdd_shaped(value)) {
            const parsed = svdd_output_schema.safeParse(value);
            if (parsed.success) {
                svdd[key] = parsed.data;
                continue;
            }
        }

        const parsed = model_output_schema.safeParse(value);
        if (parsed.success) models[key] = parsed.data;
    }

    const empty = Object.keys(models).length === 0 && Object.keys(svdd).length === 0 && frame_paths.length === 0;
    return empty ? null : { models, svdd, frame_paths };
};

export const worst_verdict = (_output: ThermalModelOutput) =>
    _output.summary?.verdict ?? _output.cycles.at(-1)?.verdict ?? "UNKNOWN";

export const max_severity_ratio = (_output: ThermalModelOutput) =>
    _output.summary?.max_severity_ratio ?? Math.max(0, ..._output.cycles.map((_cycle) => _cycle.severity_ratio ?? 0));

export const svdd_item_verdict = (_item: SvddResultItem): Verdict =>
    roll_up_verdict([_item.verdict, _item.metrics?.svdd?.verdict, _item.metrics?.boundary?.verdict]);

export const svdd_item_severity = (_item: SvddResultItem): number | null => {
    const values = [
        severity_pct(_item.metrics?.svdd?.distance, _item.metrics?.svdd?.threshold),
        severity_pct(_item.metrics?.boundary?.distance, _item.metrics?.boundary?.threshold),
    ].filter((_value): _value is number => _value !== null);
    return values.length > 0 ? Math.max(...values) : null;
};

export type BlockSummary = {
    verdict: Verdict;
    severity_pct: number | null;
    confidence: ModelConfidence | null;
    n: number;
    n_watch: number;
    n_alert: number;
};

export const svdd_summary = (_output: SvddOutput): BlockSummary => {
    const verdicts = _output.results.map(svdd_item_verdict);
    const severities = _output.results.map(svdd_item_severity).filter((_value): _value is number => _value !== null);

    return {
        verdict: roll_up_verdict(verdicts),
        severity_pct: severities.length > 0 ? Math.max(...severities) : null,
        confidence: null,
        n: _output.results.length,
        n_watch: verdicts.filter((_verdict) => _verdict === "WATCH").length,
        n_alert: verdicts.filter((_verdict) => _verdict === "ALERT").length,
    };
};

export const model_summary = (_output: ThermalModelOutput): BlockSummary => {
    const verdicts = _output.cycles.map((_cycle) => normalize_verdict(_cycle.verdict));
    const ratio = max_severity_ratio(_output);

    return {
        verdict: normalize_verdict(worst_verdict(_output)),
        severity_pct: Number.isFinite(ratio) ? ratio * 100 : null,
        confidence: model_confidence(_output),
        n: _output.summary?.n_cycles ?? _output.cycles.length,
        n_watch: _output.summary?.n_watch ?? verdicts.filter((_verdict) => _verdict === "WATCH").length,
        n_alert: _output.summary?.n_alert ?? verdicts.filter((_verdict) => _verdict === "ALERT").length,
    };
};

export type ResultBlock = BlockSummary & {
    code: string;
    kind: "model" | "svdd";
};

export type ResultSummary = {
    verdict: Verdict;
    max_severity_pct: number | null;
    blocks: ResultBlock[];
    driver_codes: string[];
    cleared_codes: string[];
    n_reported: number;
    partial: boolean;
};

export type FrameVerdict = {
    code: string;
    verdict: Verdict | null;
};

export type FrameRow = {
    index: number;
    path: string;
    verdicts: FrameVerdict[];
};

const cycle_verdict_at = (_output: ThermalModelOutput, _index: number): Verdict | null => {
    const cycle = _output.cycles.find((_cycle) => _index >= _cycle.start_frame && _index <= _cycle.end_frame);
    return cycle ? normalize_verdict(cycle.verdict) : null;
};

export const frame_rows = (_result: ThermalResult): FrameRow[] =>
    _result.frame_paths.map((_path, _index) => ({
        index: _index,
        path: _path,
        verdicts: [
            ...Object.entries(_result.models).map<FrameVerdict>(([_code, _output]) => ({
                code: _code,
                verdict: cycle_verdict_at(_output, _index),
            })),
            ...Object.entries(_result.svdd).map<FrameVerdict>(([_code, _output]) => {
                const item = _output.results[_index];
                return { code: _code, verdict: item ? svdd_item_verdict(item) : null };
            }),
        ],
    }));

export const result_summary = (_result: ThermalResult): ResultSummary => {
    const blocks: ResultBlock[] = [
        ...Object.entries(_result.models).map<ResultBlock>(([_code, _output]) => ({
            code: _code,
            kind: "model",
            ...model_summary(_output),
        })),
        ...Object.entries(_result.svdd).map<ResultBlock>(([_code, _output]) => ({
            code: _code,
            kind: "svdd",
            ...svdd_summary(_output),
        })),
    ].sort((_a, _b) => {
        const by_verdict = verdict_rank[_b.verdict] - verdict_rank[_a.verdict];
        return by_verdict !== 0 ? by_verdict : (_b.severity_pct ?? -1) - (_a.severity_pct ?? -1);
    });

    const severities = blocks
        .map((_block) => _block.severity_pct)
        .filter((_value): _value is number => _value !== null);
    const verdict = roll_up_verdict(blocks.map((_block) => _block.verdict));
    const reported = blocks.filter((_block) => _block.verdict !== "UNKNOWN");

    return {
        verdict,
        max_severity_pct: severities.length > 0 ? Math.max(...severities) : null,
        blocks,
        driver_codes: blocks.filter((_block) => _block.verdict === verdict).map((_block) => _block.code),
        cleared_codes: blocks.filter((_block) => _block.verdict === "NORMAL").map((_block) => _block.code),
        n_reported: reported.length,
        partial: reported.length < blocks.length,
    };
};
