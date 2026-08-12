import { media_url } from "@/lib/media";
import { model_summary, type ThermalModelOutput } from "@/lib/thermal-result";
import { format_pct, normalize_verdict, verdict_tone } from "@/lib/verdict";
import Stat from "@/components/stat";

type Props = { model_code: string; output: ThermalModelOutput };

export default function ThermalPanel({ model_code, output }: Props) {
    const summary = model_summary(output);

    return (
        <div className="bg-base-300 rounded-box flex flex-col gap-3 p-3">
            <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-semibold">{model_code}</span>
                <span className={`badge badge-sm ${verdict_tone[summary.verdict]}`}>{summary.verdict}</span>
                <span className="text-base-content/50 text-xs">{output.status}</span>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
                {output.frames && (
                    <>
                        <Stat label="frames" value={String(output.frames.n)} />
                        {output.frames.max_temp_degC != null && (
                            <Stat label="max temp" value={`${output.frames.max_temp_degC.toFixed(1)}°C`} />
                        )}
                        {output.frames.threshold_degC != null && (
                            <Stat label="threshold" value={`${output.frames.threshold_degC.toFixed(1)}°C`} />
                        )}
                    </>
                )}
                <Stat label="cycles" value={String(summary.n)} />
                <Stat label="max severity" value={format_pct(summary.severity_pct)} />
            </div>

            {output.visualization?.path && (
                <div className="flex flex-col gap-1">
                    <span className="text-base-content/50 text-xs">Visualization</span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={media_url(output.visualization.path, "original")}
                        alt={`${model_code} visualization`}
                        className="border-base-content/10 max-w-xs rounded-lg border"
                    />
                </div>
            )}

            {output.cycles.length > 0 && (
                <div className="overflow-x-auto">
                    <table className="table-zebra table-xs table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Frames</th>
                                <th>Severity</th>
                                <th>Spatial z</th>
                                <th>Level z</th>
                                <th>Verdict</th>
                            </tr>
                        </thead>
                        <tbody>
                            {output.cycles.map((_cycle) => {
                                const verdict = normalize_verdict(_cycle.verdict);
                                return (
                                    <tr key={_cycle.index}>
                                        <td>{_cycle.index}</td>
                                        <td className="font-mono">
                                            {_cycle.start_frame}-{_cycle.end_frame}
                                            {_cycle.truncated && <span className="text-warning ml-1">trunc</span>}
                                        </td>
                                        <td className="font-mono font-semibold tabular-nums">
                                            {_cycle.severity_ratio != null
                                                ? format_pct(_cycle.severity_ratio * 100)
                                                : "-"}
                                        </td>
                                        <td className="font-mono tabular-nums">
                                            {_cycle.spatial_z?.toFixed(2) ?? "-"}
                                        </td>
                                        <td className="font-mono tabular-nums">{_cycle.level_z?.toFixed(2) ?? "-"}</td>
                                        <td>
                                            <span className={`badge badge-xs ${verdict_tone[verdict]}`}>{verdict}</span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
