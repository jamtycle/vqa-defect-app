export type Verdict = "NORMAL" | "WATCH" | "ALERT" | "UNKNOWN";

export const verdict_rank: Record<Verdict, number> = {
    UNKNOWN: 0,
    NORMAL: 1,
    WATCH: 2,
    ALERT: 3,
};

export const verdict_tone: Record<Verdict, string> = {
    NORMAL: "badge-success",
    WATCH: "badge-warning",
    ALERT: "badge-error",
    UNKNOWN: "badge-ghost",
};

export const verdict_border: Record<Verdict, string> = {
    NORMAL: "border-success",
    WATCH: "border-warning",
    ALERT: "border-error",
    UNKNOWN: "border-base-content/20",
};

export const verdict_fill: Record<Verdict, string> = {
    NORMAL: "bg-success",
    WATCH: "bg-warning",
    ALERT: "bg-error",
    UNKNOWN: "bg-base-content/30",
};

export const verdict_text: Record<Verdict, string> = {
    NORMAL: "text-success",
    WATCH: "text-warning",
    ALERT: "text-error",
    UNKNOWN: "text-base-content/60",
};

export const verdict_color: Record<Verdict, string> = {
    NORMAL: "var(--viz-pass)",
    WATCH: "#eab308",
    ALERT: "var(--viz-fail)",
    UNKNOWN: "var(--viz-muted)",
};

export const normalize_verdict = (_value: string | null | undefined): Verdict => {
    if (!_value) return "UNKNOWN";
    const upper = _value.toUpperCase();
    if (upper === "OK") return "NORMAL";
    if (upper === "NORMAL" || upper === "WATCH" || upper === "ALERT") return upper;
    return "UNKNOWN";
};

export const roll_up_verdict = (_values: (string | null | undefined)[]): Verdict =>
    _values
        .map(normalize_verdict)
        .reduce<Verdict>(
            (_worst, _current) => (verdict_rank[_current] > verdict_rank[_worst] ? _current : _worst),
            "UNKNOWN",
        );

export const severity_pct = (
    _distance: number | null | undefined,
    _threshold: number | null | undefined,
): number | null => {
    if (typeof _distance !== "number" || !Number.isFinite(_distance)) return null;
    if (typeof _threshold !== "number" || !Number.isFinite(_threshold) || _threshold <= 0) return null;
    return (_distance / _threshold) * 100;
};

export const severity_cap = 150;

export const format_pct = (_value: number | null | undefined): string =>
    typeof _value === "number" && Number.isFinite(_value) ? `${_value.toFixed(1)}%` : "-";
