"use client";

import { useMemo } from "react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Line,
    LineChart,
    Pie,
    PieChart,
    ReferenceLine,
    ResponsiveContainer,
    Scatter,
    ScatterChart,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import type { LiveImage } from "@/stores/live";
import { parse_thermal_result, result_summary } from "@/lib/thermal-result";
import { format_pct, normalize_verdict, severity_cap, verdict_color, verdict_tone, type Verdict } from "@/lib/verdict";
import InfoTip from "@/components/info-tip";

const axis_style = { fill: "var(--viz-muted)", fontSize: 11 };

const tooltip_style = {
    background: "var(--viz-surface)",
    border: "1px solid var(--viz-border)",
    borderRadius: 8,
    color: "var(--viz-ink)",
    fontSize: 12,
};

const bin_count = 10;

const ClippedDot = ({ cx, cy, payload }: { cx?: number; cy?: number; payload?: { clipped?: boolean } }) => {
    if (!payload?.clipped || typeof cx !== "number" || typeof cy !== "number") return <g />;
    return (
        <path
            d={`M ${cx} ${cy - 5} l 5 8 l -10 0 Z`}
            fill="var(--viz-fail)"
            stroke="var(--viz-surface)"
            strokeWidth={1}
        />
    );
};

type Props = {
    images: LiveImage[];
    threshold: number;
    onThresholdChange: (_value: number) => void;
};

export default function LiveCharts({ images, threshold, onThresholdChange }: Props) {
    const scored = useMemo(
        () =>
            images
                .map((_image, _index) => ({ index: _index + 1, confidence: _image.confidence }))
                .filter((_row): _row is { index: number; confidence: number } => typeof _row.confidence === "number"),
        [images],
    );

    const unscored = images.length - scored.length;

    const histogram = useMemo(() => {
        const bins = Array.from({ length: bin_count }, (_unused, _index) => ({
            bucket: `${(_index / bin_count).toFixed(1)}-${((_index + 1) / bin_count).toFixed(1)}`,
            count: 0,
        }));
        for (const row of scored) {
            const slot = Math.min(bin_count - 1, Math.max(0, Math.floor(row.confidence * bin_count)));
            bins[slot].count += 1;
        }
        return bins;
    }, [scored]);

    const split = useMemo(() => {
        const pass = scored.filter((_row) => _row.confidence >= threshold).length;
        return [
            { name: `≥ ${threshold}`, value: pass, color: "var(--viz-pass)" },
            { name: `< ${threshold}`, value: scored.length - pass, color: "var(--viz-fail)" },
        ];
    }, [scored, threshold]);

    const thermal = useMemo(() => {
        const all = images.map((_image, _index) => {
            const parsed = parse_thermal_result(_image.raw_result);
            const summary = parsed ? result_summary(parsed) : null;
            const scored_batch = summary !== null && summary.blocks.length > 0;
            return {
                index: _index + 1,
                image_path: _image.image_path,
                source: _image.source,
                confidence: _image.confidence,
                severity_pct: scored_batch ? (summary.max_severity_pct ?? null) : null,
                verdict: scored_batch ? summary.verdict : null,
                drivers: scored_batch ? summary.driver_codes.join(", ") : "",
            };
        });

        const rows = all
            .filter(
                (_row): _row is typeof _row & { severity_pct: number; verdict: Verdict } =>
                    _row.severity_pct !== null && _row.verdict !== null,
            )
            .map((_row) => ({
                ..._row,
                severity_plot: Math.min(severity_cap, _row.severity_pct),
                clipped: _row.severity_pct > severity_cap,
            }));

        const verdict_counts = all.reduce<Record<string, number>>((_acc, _row) => {
            if (_row.verdict) _acc[_row.verdict] = (_acc[_row.verdict] ?? 0) + 1;
            return _acc;
        }, {});

        return {
            all,
            rows,
            verdict_split: Object.entries(verdict_counts).map(([_name, _value]) => ({ name: _name, value: _value })),
        };
    }, [images]);

    if (images.length === 0) return <p className="opacity-70">No results yet.</p>;

    return (
        <div className="viz-root flex flex-col gap-4">
            {thermal.rows.length > 0 && (
                <div className="grid gap-4 lg:grid-cols-2">
                    <figure className="bg-base-100 rounded-box p-4">
                        <figcaption className="mb-2 flex items-center gap-1.5 font-medium">
                            Severity over sequence
                            <InfoTip label="About the severity chart" position="tooltip-right">
                                One point per batch: the worst model&apos;s distance as a percentage of <em>its own</em>{" "}
                                threshold.
                                <br />
                                The dashed line at 100% is the decision boundary. Above it, the batch fell outside the
                                model&apos;s learned normal range.
                                <br />
                                The scale caps at {severity_cap}%. Batches past that are pinned to the top and marked
                                with a red triangle; hover to read the true value. Past the boundary the exact multiple
                                carries no extra meaning.
                                <br />
                                Rising runs mean drift even while batches still pass.
                            </InfoTip>
                        </figcaption>
                        <ResponsiveContainer width="100%" height={220}>
                            <LineChart data={thermal.rows} margin={{ top: 4, right: 8, bottom: 4, left: -16 }}>
                                <CartesianGrid stroke="var(--viz-grid)" vertical={false} />
                                <XAxis dataKey="index" tick={axis_style} stroke="var(--viz-axis)" />
                                <YAxis
                                    tick={axis_style}
                                    stroke="var(--viz-axis)"
                                    unit="%"
                                    domain={[0, severity_cap]}
                                    ticks={[0, 50, 100, severity_cap]}
                                    allowDataOverflow
                                />
                                <Tooltip
                                    contentStyle={tooltip_style}
                                    cursor={{ stroke: "var(--viz-axis)" }}
                                    formatter={(_value, _name, _item) => {
                                        const row = _item?.payload as { severity_pct?: number; clipped?: boolean };
                                        const actual = row?.severity_pct ?? Number(_value);
                                        return [
                                            row?.clipped
                                                ? `${actual.toFixed(1)}% of threshold (above the ${severity_cap}% cap)`
                                                : `${actual.toFixed(1)}% of threshold`,
                                            "severity",
                                        ];
                                    }}
                                    labelFormatter={(_label) => `Batch ${_label}`}
                                />
                                <ReferenceLine
                                    y={100}
                                    stroke="var(--viz-fail)"
                                    strokeDasharray="4 4"
                                    label={{ value: "threshold", fill: "var(--viz-muted)", fontSize: 10 }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="severity_plot"
                                    stroke="var(--viz-series-1)"
                                    strokeWidth={2}
                                    dot={<ClippedDot />}
                                    activeDot={{ r: 4 }}
                                    isAnimationActive={false}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </figure>

                    <figure className="bg-base-100 rounded-box p-4">
                        <figcaption className="mb-2 flex items-center gap-1.5 font-medium">
                            Verdict distribution
                            <InfoTip label="About the verdict chart">
                                How the {thermal.rows.length} scored batch{thermal.rows.length === 1 ? "" : "es"} split
                                by final verdict.
                                <br />
                                Each batch counts once, under its <em>worst</em> model. A batch one model flagged and
                                another cleared counts as flagged.
                            </InfoTip>
                        </figcaption>
                        <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                                <Pie
                                    data={thermal.verdict_split}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius={45}
                                    outerRadius={75}
                                    paddingAngle={2}
                                    stroke="var(--viz-surface)"
                                    strokeWidth={2}
                                    label={({ name, value }) => `${name}: ${value}`}
                                    isAnimationActive={false}
                                >
                                    {thermal.verdict_split.map((_slice) => (
                                        <Cell key={_slice.name} fill={verdict_color[normalize_verdict(_slice.name)]} />
                                    ))}
                                </Pie>
                                <Legend />
                                <Tooltip
                                    contentStyle={tooltip_style}
                                    formatter={(_value, _name) => [`${Number(_value)} batches`, String(_name)]}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </figure>
                </div>
            )}

            {scored.length === 0 ? (
                <p className="flex items-center gap-1.5 text-xs opacity-60">
                    Confidence charts hidden: no model emits a confidence
                    <InfoTip label="Why the confidence charts are hidden" position="tooltip-right">
                        All {images.length} batch{images.length === 1 ? "" : "es"} arrive with{" "}
                        <code>confidence: null</code>, so the confidence line, histogram, scatter and threshold split
                        would render empty. They reappear automatically once a model emits a top-level{" "}
                        <code>confidence</code>. See <code>BACKEND-REQUESTS.md</code>.
                    </InfoTip>
                </p>
            ) : (
                <>
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                        <label className="flex items-center gap-2">
                            <span>Split threshold</span>
                            <input
                                type="number"
                                min={0}
                                max={1}
                                step={0.05}
                                value={threshold}
                                onChange={(_event) => onThresholdChange(Number(_event.target.value))}
                                className="input input-bordered input-sm w-24"
                            />
                        </label>
                        <span className="opacity-70">
                            {scored.length} scored{unscored > 0 && `, ${unscored} unscored (confidence null)`}
                        </span>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2">
                        <figure className="bg-base-100 rounded-box p-4">
                            <figcaption className="mb-2 font-medium">Confidence over sequence</figcaption>
                            <ResponsiveContainer width="100%" height={220}>
                                <LineChart data={scored} margin={{ top: 4, right: 8, bottom: 4, left: -16 }}>
                                    <CartesianGrid stroke="var(--viz-grid)" vertical={false} />
                                    <XAxis dataKey="index" tick={axis_style} stroke="var(--viz-axis)" />
                                    <YAxis domain={[0, 1]} tick={axis_style} stroke="var(--viz-axis)" />
                                    <Tooltip contentStyle={tooltip_style} cursor={{ stroke: "var(--viz-axis)" }} />
                                    <Line
                                        type="monotone"
                                        dataKey="confidence"
                                        stroke="var(--viz-series-1)"
                                        strokeWidth={2}
                                        dot={false}
                                        isAnimationActive={false}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </figure>

                        <figure className="bg-base-100 rounded-box p-4">
                            <figcaption className="mb-2 font-medium">Confidence distribution</figcaption>
                            <ResponsiveContainer width="100%" height={220}>
                                <BarChart data={histogram} margin={{ top: 4, right: 8, bottom: 4, left: -16 }}>
                                    <CartesianGrid stroke="var(--viz-grid)" vertical={false} />
                                    <XAxis
                                        dataKey="bucket"
                                        tick={{ ...axis_style, fontSize: 9 }}
                                        stroke="var(--viz-axis)"
                                    />
                                    <YAxis allowDecimals={false} tick={axis_style} stroke="var(--viz-axis)" />
                                    <Tooltip contentStyle={tooltip_style} cursor={{ fill: "var(--viz-grid)" }} />
                                    <Bar
                                        dataKey="count"
                                        fill="var(--viz-series-1)"
                                        radius={[4, 4, 0, 0]}
                                        isAnimationActive={false}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </figure>

                        <figure className="bg-base-100 rounded-box p-4">
                            <figcaption className="mb-2 font-medium">Confidence by image</figcaption>
                            <ResponsiveContainer width="100%" height={220}>
                                <ScatterChart margin={{ top: 4, right: 8, bottom: 4, left: -16 }}>
                                    <CartesianGrid stroke="var(--viz-grid)" />
                                    <XAxis dataKey="index" type="number" tick={axis_style} stroke="var(--viz-axis)" />
                                    <YAxis
                                        dataKey="confidence"
                                        type="number"
                                        domain={[0, 1]}
                                        tick={axis_style}
                                        stroke="var(--viz-axis)"
                                    />
                                    <Tooltip contentStyle={tooltip_style} cursor={{ stroke: "var(--viz-axis)" }} />
                                    <Scatter data={scored} fill="var(--viz-series-1)" isAnimationActive={false} />
                                </ScatterChart>
                            </ResponsiveContainer>
                        </figure>

                        <figure className="bg-base-100 rounded-box p-4">
                            <figcaption className="mb-2 flex items-center gap-1.5 font-medium">
                                Split at threshold
                                <InfoTip label="About the split chart">
                                    A client-side threshold on <code>confidence</code>, not a model verdict.
                                    <br />
                                    <code>label</code> is never populated by the backend.
                                </InfoTip>
                            </figcaption>
                            <ResponsiveContainer width="100%" height={220}>
                                <PieChart>
                                    <Pie
                                        data={split}
                                        dataKey="value"
                                        nameKey="name"
                                        innerRadius={45}
                                        outerRadius={75}
                                        paddingAngle={2}
                                        stroke="var(--viz-surface)"
                                        strokeWidth={2}
                                        label={({ name, value }) => `${name}: ${value}`}
                                        isAnimationActive={false}
                                    >
                                        {split.map((_slice) => (
                                            <Cell key={_slice.name} fill={_slice.color} />
                                        ))}
                                    </Pie>
                                    <Legend />
                                    <Tooltip contentStyle={tooltip_style} />
                                </PieChart>
                            </ResponsiveContainer>
                        </figure>
                    </div>
                </>
            )}

            <details className="bg-base-100 rounded-box p-4">
                <summary className="cursor-pointer font-medium">Table view</summary>
                <div className="mt-2 max-h-72 overflow-auto">
                    <table className="table-zebra table-xs table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Image</th>
                                <th>Verdict</th>
                                <th>Severity</th>
                                <th>Flagged by</th>
                                {scored.length > 0 && <th>Confidence</th>}
                                <th>Source</th>
                            </tr>
                        </thead>
                        <tbody>
                            {thermal.all.map((_row) => (
                                <tr key={_row.image_path}>
                                    <td>{_row.index}</td>
                                    <td className="font-mono text-xs">{_row.image_path}</td>
                                    <td>
                                        {_row.verdict ? (
                                            <span className={`badge badge-xs ${verdict_tone[_row.verdict]}`}>
                                                {_row.verdict}
                                            </span>
                                        ) : (
                                            "-"
                                        )}
                                    </td>
                                    <td className="font-mono tabular-nums">{format_pct(_row.severity_pct)}</td>
                                    <td className="font-mono text-xs">{_row.drivers || "-"}</td>
                                    {scored.length > 0 && (
                                        <td className="font-mono tabular-nums">
                                            {typeof _row.confidence === "number" ? _row.confidence.toFixed(3) : "-"}
                                        </td>
                                    )}
                                    <td>{_row.source ?? "-"}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </details>
        </div>
    );
}
