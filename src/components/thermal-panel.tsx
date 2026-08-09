import { media_url, file_name_of } from "@/lib/media";
import { max_severity_ratio, worst_verdict, type ThermalResult } from "@/lib/thermal-result";
import ThermalFrame from "@/components/thermal-frame";

type Props = { result: ThermalResult };

const verdict_tone: Record<string, string> = {
    ALERT: "badge-error",
    WATCH: "badge-warning",
    OK: "badge-success",
};

const Stat = ({ label, value }: { label: string; value: string }) => (
    <span className="bg-base-100 rounded-box flex items-center gap-1 px-2 py-1">
        <span className="text-base-content/50 uppercase tracking-wide">{label}</span>
        <span className="font-mono font-semibold">{value}</span>
    </span>
);

export default function ThermalPanel({ result }: Props) {
    return (
        <div className="flex flex-col gap-4">
            {Object.entries(result.models).map(([_model_code, _output]) => (
                <div key={_model_code} className="bg-base-300 rounded-box flex flex-col gap-3 p-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-semibold">{_model_code}</span>
                        <span className={`badge badge-sm ${verdict_tone[worst_verdict(_output)] ?? "badge-ghost"}`}>
                            {worst_verdict(_output)}
                        </span>
                        <span className="text-base-content/50 text-xs">{_output.status}</span>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs">
                        {_output.frames && (
                            <>
                                <Stat label="frames" value={String(_output.frames.n)} />
                                {_output.frames.max_temp_degC != null && (
                                    <Stat label="max temp" value={`${_output.frames.max_temp_degC.toFixed(1)}°C`} />
                                )}
                                {_output.frames.threshold_degC != null && (
                                    <Stat label="threshold" value={`${_output.frames.threshold_degC.toFixed(1)}°C`} />
                                )}
                            </>
                        )}
                        <Stat label="cycles" value={String(_output.summary?.n_cycles ?? _output.cycles.length)} />
                        <Stat label="max severity" value={max_severity_ratio(_output).toFixed(2)} />
                    </div>

                    {_output.visualization?.path && (
                        <div className="flex flex-col gap-1">
                            <span className="text-base-content/50 text-xs">Visualization</span>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={media_url(_output.visualization.path, "original")}
                                alt={`${_model_code} visualization`}
                                className="border-base-content/10 max-w-xs rounded-lg border"
                            />
                        </div>
                    )}

                    {_output.cycles.length > 0 && (
                        <div className="overflow-x-auto">
                            <table className="table-zebra table table-xs">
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
                                    {_output.cycles.map((_cycle) => (
                                        <tr key={_cycle.index}>
                                            <td>{_cycle.index}</td>
                                            <td className="font-mono">
                                                {_cycle.start_frame}–{_cycle.end_frame}
                                                {_cycle.truncated && <span className="text-warning ml-1">trunc</span>}
                                            </td>
                                            <td className="font-mono tabular-nums">
                                                {_cycle.severity_ratio?.toFixed(2) ?? "—"}
                                            </td>
                                            <td className="font-mono tabular-nums">
                                                {_cycle.spatial_z?.toFixed(2) ?? "—"}
                                            </td>
                                            <td className="font-mono tabular-nums">
                                                {_cycle.level_z?.toFixed(2) ?? "—"}
                                            </td>
                                            <td>
                                                <span
                                                    className={`badge badge-xs ${
                                                        verdict_tone[_cycle.verdict] ?? "badge-ghost"
                                                    }`}
                                                >
                                                    {_cycle.verdict}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            ))}

            {result.frame_paths.length > 0 && (
                <div className="flex flex-col gap-1.5">
                    <span className="text-base-content/50 text-xs">Source frames ({result.frame_paths.length})</span>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                        {result.frame_paths.map((_path) => (
                            <div
                                key={_path}
                                title={file_name_of(_path)}
                                className="aspect-square w-16 shrink-0 overflow-hidden rounded-lg"
                            >
                                <ThermalFrame
                                    src={media_url(_path, "thumbnail")}
                                    alt={file_name_of(_path)}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
