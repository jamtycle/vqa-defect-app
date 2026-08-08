export const format_train_time = (_ms: number) => {
    const hours = Math.floor(_ms / 3_600_000);
    const minutes = Math.floor((_ms % 3_600_000) / 60_000);
    const seconds = Math.floor((_ms % 60_000) / 1_000);
    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
};

export const format_elapsed = (_start_iso: string, _now: Date) => {
    const diff = Math.max(0, _now.getTime() - new Date(_start_iso).getTime());
    const hours = Math.floor(diff / 3_600_000);
    const minutes = Math.floor((diff % 3_600_000) / 60_000);
    const seconds = Math.floor((diff % 60_000) / 1_000);
    return [hours, minutes, seconds].map((_part) => String(_part).padStart(2, "0")).join(":");
};

export const format_date = (_iso: string) =>
    new Date(_iso).toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" });
