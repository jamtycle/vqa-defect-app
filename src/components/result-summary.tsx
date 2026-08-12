import { result_summary, type ResultBlock, type ResultSummary, type ThermalResult } from "@/lib/thermal-result";
import {
    format_pct,
    severity_cap,
    verdict_border,
    verdict_fill,
    verdict_text,
    verdict_tone,
    type Verdict,
} from "@/lib/verdict";

type Props = { result: ThermalResult };

const list = (_codes: string[]) =>
    _codes.length <= 1 ? (_codes[0] ?? "") : `${_codes.slice(0, -1).join(", ")} and ${_codes.at(-1)}`;

const headline = (_summary: ResultSummary) => {
    if (_summary.verdict === "ALERT") return `Defective per ${list(_summary.driver_codes)}`;
    if (_summary.verdict === "WATCH") return `Flagged by ${list(_summary.driver_codes)}`;
    if (_summary.verdict === "NORMAL") return "Batch normal";
    return "No verdict yet";
};

const near_miss_threshold = 0.95;

const subline = (_summary: ResultSummary) => {
    const parts: string[] = [];
    const flagged = _summary.verdict === "WATCH" || _summary.verdict === "ALERT";
    const near_miss = _summary.blocks
        .filter(
            (_block) =>
                _block.verdict === "NORMAL" &&
                _block.confidence !== null &&
                _block.confidence.value >= near_miss_threshold,
        )
        .map((_block) => _block.code);

    if (flagged && _summary.cleared_codes.length > 0) parts.push(`${list(_summary.cleared_codes)} cleared it`);
    if (near_miss.length > 0) parts.push(`${list(near_miss)} passed but sits near its threshold`);
    if (_summary.partial) parts.push(`${_summary.n_reported} of ${_summary.blocks.length} models reported`);

    return parts.join(" · ");
};

const block_count = (_block: ResultBlock) =>
    _block.kind === "svdd"
        ? `${_block.n} frame${_block.n === 1 ? "" : "s"}`
        : `${_block.n} cycle${_block.n === 1 ? "" : "s"}`;

const SeverityBar = ({ value, verdict }: { value: number; verdict: Verdict }) => (
    <div
        className="bg-base-300 relative h-2 w-full overflow-hidden rounded-full"
        title={
            value > severity_cap
                ? `${value.toFixed(1)}% of threshold, above the ${severity_cap}% cap`
                : `${value.toFixed(1)}% of threshold`
        }
    >
        <div
            className={`h-full rounded-full ${verdict_fill[verdict]}`}
            style={{ width: `${Math.min(100, (value / severity_cap) * 100)}%` }}
        />
        <div
            className="bg-base-content/40 absolute inset-y-0 w-px"
            style={{ left: `${(100 / severity_cap) * 100}%` }}
            title="decision boundary"
        />
        {value > severity_cap && <div className="bg-error absolute inset-y-0 right-0 w-1" />}
    </div>
);

export default function ResultSummary({ result }: Props) {
    const summary = result_summary(result);
    const detail = subline(summary);

    return (
        <div
            className={`bg-base-200 rounded-box flex flex-col gap-3 border-l-4 p-3 ${verdict_border[summary.verdict]}`}
        >
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className={`badge badge-sm ${verdict_tone[summary.verdict]}`}>{summary.verdict}</span>
                        <span className="text-sm font-semibold">{headline(summary)}</span>
                    </div>
                    {detail && <span className="text-base-content/60 text-xs">{detail}</span>}
                </div>

                <div className="flex items-baseline gap-1.5">
                    <span className={`font-mono text-2xl font-semibold tabular-nums ${verdict_text[summary.verdict]}`}>
                        {format_pct(summary.max_severity_pct)}
                    </span>
                    <span className="text-base-content/60 text-xs">of threshold</span>
                </div>
            </div>

            {summary.max_severity_pct !== null && (
                <SeverityBar value={summary.max_severity_pct} verdict={summary.verdict} />
            )}

            <ol className="flex flex-col gap-1.5 text-xs">
                {summary.blocks.map((_block, _index) => (
                    <li
                        key={_block.code}
                        className="bg-base-100 rounded-box flex flex-wrap items-center gap-x-3 gap-y-1 px-2 py-1.5"
                    >
                        <span className="text-base-content/40 font-mono tabular-nums">{_index + 1}</span>
                        <span className="font-mono font-semibold">{_block.code}</span>
                        <span className={`badge badge-xs ${verdict_tone[_block.verdict]}`}>{_block.verdict}</span>

                        <span className="flex items-baseline gap-1">
                            <span className="font-mono font-semibold tabular-nums">
                                {format_pct(_block.severity_pct)}
                            </span>
                            <span className="text-base-content/50">of threshold</span>
                        </span>

                        {_block.confidence ? (
                            <span
                                className="border-base-content/15 flex items-baseline gap-1 border-l pl-3"
                                title={`${format_pct(_block.confidence.value * 100)} of normal training samples deviate less than this reading (${_block.confidence.channel} = ${_block.confidence.z.toFixed(2)}, normal CDF).\nThis is confidence that the reading deviates, not confidence in the ${_block.verdict} verdict.\nA high value alongside NORMAL means a near-miss.`}
                            >
                                <span className="font-mono font-semibold tabular-nums">
                                    {format_pct(_block.confidence.value * 100)}
                                </span>
                                <span className="text-base-content/50">
                                    anomaly confidence · {_block.confidence.channel} {_block.confidence.z.toFixed(2)}
                                </span>
                            </span>
                        ) : (
                            <span
                                className="border-base-content/15 text-base-content/40 border-l pl-3 italic"
                                title="This model reports no z-scores, so no calibrated confidence can be derived from its output."
                            >
                                no confidence reported
                            </span>
                        )}

                        <span className="text-base-content/50 ml-auto">{block_count(_block)}</span>
                    </li>
                ))}
            </ol>
        </div>
    );
}
