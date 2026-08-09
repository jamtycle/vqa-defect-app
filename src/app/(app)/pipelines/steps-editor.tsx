"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { error_message } from "@/lib/api";
import { type PipelineStep } from "@/lib/schemas";
import { useQuery } from "@tanstack/react-query";
import { getAIModels } from "@/server/aiModels";
import { updatePipelineSteps } from "@/server/pipelines";

type Props = { pipeline_id: string; initial_steps: PipelineStep[] };

export default function StepsEditor({ pipeline_id, initial_steps }: Props) {
    const router = useRouter();
    const [order, setOrder] = useState<PipelineStep[]>(initial_steps);
    const [next_model_id, setNextModelId] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const modelList = useQuery<Awaited<ReturnType<typeof getAIModels>>>({
        queryKey: ["ai_models"],
        queryFn: () => getAIModels(),
    });

    useEffect(() => console.log(modelList.data), [modelList.data, modelList.isSuccess]);

    const model_label = (_model_id: string) =>
        (modelList.isSuccess && modelList.data.find((_model) => _model.id === _model_id)?.model_name) ?? _model_id;

    const add_step = () => {
        if (!next_model_id) return;
        setOrder([
            ...order,
            {
                id: `local-${Date.now()}`,
                pipeline_id,
                model_id: next_model_id,
                step_order: order.length,
                config: {},
            },
        ]);
        setNextModelId("");
    };

    const remove_step = (_index: number) => setOrder(order.filter((_step, _i) => _i !== _index));

    const move = (_index: number, _delta: number) => {
        const target = _index + _delta;
        if (target < 0 || target >= order.length) return;
        const next = [...order];
        [next[_index], next[target]] = [next[target], next[_index]];
        setOrder(next);
    };

    const save = async () => {
        setSaving(true);
        setError(null);
        try {
            const steps = await updatePipelineSteps(
                pipeline_id,
                order.map((_step, _index) => ({
                    model_id: _step.model_id,
                    step_order: _index,
                    config: _step.config ?? {},
                })),
            );
            setOrder(steps);
            router.refresh();
        } catch (_error) {
            setError(error_message(_error));
        }
        setSaving(false);
    };

    return (
        <div className="flex flex-col gap-3">
            {error && (
                <div role="alert" className="alert alert-error rounded-box">
                    <span>{error}</span>
                </div>
            )}

            {order.length === 0 ? (
                <p className="opacity-70">No steps yet.</p>
            ) : (
                <ol className="flex flex-col gap-2">
                    {order.map((_step, _index) => (
                        <li key={_step.id} className="bg-base-100 rounded-box flex items-center gap-3 p-3">
                            <span className="badge badge-neutral">{_index + 1}</span>
                            <span className="flex-1 font-mono text-sm">{model_label(_step.model_id)}</span>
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
                            <button
                                type="button"
                                className="btn btn-xs btn-error btn-outline"
                                onClick={() => remove_step(_index)}
                            >
                                Remove
                            </button>
                        </li>
                    ))}
                </ol>
            )}

            <div className="border-base-300 flex items-center gap-2 border-t pt-4">
                <select
                    value={next_model_id}
                    onChange={(_event) => setNextModelId(_event.target.value)}
                    className="select select-sm flex-1"
                >
                    <option value="" disabled>
                        Add a model
                    </option>
                    {modelList.isSuccess &&
                        modelList.data.map((_model) => (
                            <option key={_model.id} value={_model.id}>
                                {_model.model_name}
                            </option>
                        ))}
                </select>
                <button type="button" className="btn btn-sm" disabled={!next_model_id} onClick={add_step}>
                    + Add step
                </button>
            </div>

            <button type="button" className="btn btn-primary mt-2 w-fit" disabled={saving} onClick={() => void save()}>
                {saving ? "Saving…" : "Save order"}
            </button>
        </div>
    );
}
