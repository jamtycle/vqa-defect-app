import type { ReactNode } from "react";

type Props = { label: string; children: ReactNode; position?: string };

export default function InfoTip({ label, children, position = "tooltip-left" }: Props) {
    return (
        <span className={`tooltip ${position} align-middle`}>
            <span className="tooltip-content text-left text-xs leading-relaxed font-normal">{children}</span>
            <button
                type="button"
                aria-label={label}
                className="text-base-content/40 hover:text-base-content/70 focus-visible:text-base-content/70 block cursor-help"
            >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <circle cx="12" cy="12" r="9" strokeWidth={1.8} />
                    <path strokeLinecap="round" strokeWidth={2} d="M12 11.5v4.5" />
                    <path strokeLinecap="round" strokeWidth={2} d="M12 8h.01" />
                </svg>
            </button>
        </span>
    );
}
