export default function StatCard({ label, value }: { label: string; value: string }) {
    return (
        <div className="bg-base-300 flex min-w-28 shrink-0 flex-col gap-0.5 rounded-xl px-4 py-3">
            <span className="text-base-content/50 text-xs font-medium tracking-wide uppercase">{label}</span>
            <span className="text-base-content text-lg font-semibold tabular-nums">{value}</span>
        </div>
    );
}
