"use client";

import { useState } from "react";

export type PipelineStep = { id: string; label: string };

export default function Pipeline({ steps }: { steps: PipelineStep[] }) {
    const [order, setOrder] = useState<PipelineStep[]>(steps);

    const move = (_index: number, _delta: number) => {
        const target = _index + _delta;
        if (target < 0 || target >= order.length) return;
        const next = [...order];
        [next[_index], next[target]] = [next[target], next[_index]];
        setOrder(next);
    };

    if (order.length === 0) return <p className="opacity-70">No trained models yet.</p>;

    return (
        <ol className="flex flex-col gap-2">
            {order.map((_step, _index) => (
                <li key={_step.id} className="bg-base-100 flex items-center gap-3 rounded-box p-3">
                    <span className="badge badge-neutral">{_index + 1}</span>
                    <span className="flex-1 font-mono text-sm">{_step.label}</span>
                    <button
                        type="button"
                        className="btn btn-xs"
                        disabled={_index === 0}
                        onClick={() => move(_index, -1)}
                    >
                        Up
                    </button>
                    <button
                        type="button"
                        className="btn btn-xs"
                        disabled={_index === order.length - 1}
                        onClick={() => move(_index, 1)}
                    >
                        Down
                    </button>
                </li>
            ))}
        </ol>
    );
}
