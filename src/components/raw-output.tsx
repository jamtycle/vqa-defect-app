"use client";

import { useState } from "react";

type Props = { raw_result: unknown; label?: string };

export default function RawOutput({ raw_result, label = "raw_result" }: Props) {
    const [copied, setCopied] = useState(false);
    const text = JSON.stringify(raw_result ?? null, null, 2);

    const on_copy = (_event: React.MouseEvent<HTMLButtonElement>) => {
        _event.preventDefault();
        _event.stopPropagation();
        void navigator.clipboard.writeText(text).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        });
    };

    return (
        <details className="text-xs">
            <summary className="text-base-content/50 flex cursor-pointer items-center justify-between gap-2">
                <span>{label}</span>
                <button type="button" onClick={on_copy} className="btn btn-xs btn-ghost">
                    {copied ? "Copied" : "Copy"}
                </button>
            </summary>
            <pre className="bg-base-300 mt-1 max-h-64 overflow-auto rounded-lg p-2">{text}</pre>
        </details>
    );
}
