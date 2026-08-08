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
    ResponsiveContainer,
    Scatter,
    ScatterChart,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import type { LiveImage } from "@/stores/live";

const axis_style = { fill: "var(--viz-muted)", fontSize: 11 };

const tooltip_style = {
    background: "var(--viz-surface)",
    border: "1px solid var(--viz-border)",
    borderRadius: 8,
    color: "var(--viz-ink)",
    fontSize: 12,
};

const bin_count = 10;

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
            bucket: `${(_index / bin_count).toFixed(1)}–${((_index + 1) / bin_count).toFixed(1)}`,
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

    if (images.length === 0) return <p className="opacity-70">No results yet.</p>;

    return (
        <div className="viz-root flex flex-col gap-4">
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
                            <XAxis dataKey="bucket" tick={{ ...axis_style, fontSize: 9 }} stroke="var(--viz-axis)" />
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
                    <figcaption className="mb-2 font-medium">Split at threshold</figcaption>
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
                    <p className="mt-2 text-xs opacity-70">
                        This split is a client-side threshold on <code>confidence</code>, not a model verdict —{" "}
                        <code>label</code> is never populated by the backend.
                    </p>
                </figure>
            </div>

            <details className="bg-base-100 rounded-box p-4">
                <summary className="cursor-pointer font-medium">Table view</summary>
                <div className="mt-2 max-h-72 overflow-auto">
                    <table className="table-zebra table table-xs">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Image</th>
                                <th>Confidence</th>
                                <th>Source</th>
                            </tr>
                        </thead>
                        <tbody>
                            {images.map((_image, _index) => (
                                <tr key={_image.image_path}>
                                    <td>{_index + 1}</td>
                                    <td className="font-mono text-xs">{_image.image_path}</td>
                                    <td className="font-mono tabular-nums">
                                        {typeof _image.confidence === "number" ? _image.confidence.toFixed(3) : "—"}
                                    </td>
                                    <td>{_image.source ?? "—"}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </details>
        </div>
    );
}
