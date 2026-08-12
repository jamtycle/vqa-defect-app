export default function Stat({ label, value }: { label: string; value: string }) {
    return (
        <span className="bg-base-100 rounded-box flex items-center gap-1 px-2 py-1">
            <span className="text-base-content/50 tracking-wide uppercase">{label}</span>
            <span className="font-mono font-semibold">{value}</span>
        </span>
    );
}
