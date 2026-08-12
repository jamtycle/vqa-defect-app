import type { ReactNode } from "react";

type Props = { title: string; badge?: ReactNode; open?: boolean; children: ReactNode };

export default function ResultSection({ title, badge, open = false, children }: Props) {
    return (
        <details open={open} className="group">
            <summary className="text-base-content/60 flex cursor-pointer items-center gap-2 text-xs">
                <svg
                    className="h-3 w-3 shrink-0 transition-transform group-open:rotate-90"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                <span className="font-mono font-medium tracking-wide">{title}</span>
                {badge}
            </summary>
            <div className="mt-2">{children}</div>
        </details>
    );
}
