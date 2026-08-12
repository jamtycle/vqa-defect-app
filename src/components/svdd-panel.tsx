import { svdd_item_severity, svdd_item_verdict, svdd_summary, type SvddOutput } from "@/lib/thermal-result";
import { format_pct, verdict_tone } from "@/lib/verdict";
import Stat from "@/components/stat";

type Props = { model_code: string; result: SvddOutput };

export default function SvddPanel({ model_code, result }: Props) {
    const summary = svdd_summary(result);

    return (
        <div className="bg-base-300 rounded-box flex flex-col gap-3 p-3">
            <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-semibold">{model_code}</span>
                <span className={`badge badge-sm ${verdict_tone[summary.verdict]}`}>{summary.verdict}</span>
                <span className="text-base-content/50 text-xs">{result.status}</span>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
                <Stat label="frames" value={String(summary.n)} />
                <Stat label="max severity" value={format_pct(summary.severity_pct)} />
                {summary.n_watch > 0 && <Stat label="watch" value={String(summary.n_watch)} />}
                {summary.n_alert > 0 && <Stat label="alert" value={String(summary.n_alert)} />}
            </div>

            {result.results.length > 0 && (
                <div className="max-h-64 overflow-auto">
                    <table className="table-zebra table-xs table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Severity</th>
                                <th>Distance</th>
                                <th>Threshold</th>
                                <th>Boundary</th>
                                <th>Verdict</th>
                            </tr>
                        </thead>
                        <tbody>
                            {result.results.map((_item, _index) => {
                                const verdict = svdd_item_verdict(_item);
                                return (
                                    <tr key={_index}>
                                        <td>{_index}</td>
                                        <td className="font-mono font-semibold tabular-nums">
                                            {format_pct(svdd_item_severity(_item))}
                                        </td>
                                        <td className="font-mono tabular-nums">
                                            {_item.metrics?.svdd?.distance?.toFixed(6) ?? "-"}
                                        </td>
                                        <td className="font-mono tabular-nums">
                                            {_item.metrics?.svdd?.threshold?.toFixed(6) ?? "-"}
                                        </td>
                                        <td className="font-mono tabular-nums">
                                            {_item.metrics?.boundary?.distance?.toFixed(6) ?? "-"}
                                        </td>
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
