import { notFound } from "next/navigation";
import { ApiError, error_message, request } from "@/lib/api-server";
import { company_id } from "@/lib/env";
import { format_train_time } from "@/lib/format";
import { ai_model_schema, model_list_schema, type AiModel, type ModelTrain } from "@/lib/schemas";
import StatCard from "@/components/stat-card";
import Tabs from "@/components/tabs";
import Pipeline from "@/app/(app)/models/pipeline";
import {
    create_model_train,
    delete_ai_model,
    delete_model_train,
    update_ai_model,
    update_model_train,
} from "@/app/(app)/models/actions";

type Props = { params: Promise<{ model_id: string }>; searchParams: Promise<{ tab?: string; error?: string }> };

const TABS = [
    { key: "settings", label: "Settings" },
    { key: "trains", label: "Trained artifacts" },
    { key: "pipeline", label: "Pipeline" },
];

export default async function ModelDetailPage({ params, searchParams }: Props) {
    const { model_id } = await params;
    const { tab, error } = await searchParams;
    const current = TABS.some((_tab) => _tab.key === tab) ? tab! : "settings";
    const base = `/models/${model_id}`;

    let model: AiModel;
    try {
        model = await request(`/ai-models/${model_id}`, ai_model_schema);
    } catch (_error) {
        if (_error instanceof ApiError && _error.status === 404) notFound();
        return (
            <div role="alert" className="alert alert-error rounded-box">
                <span>{error_message(_error)}</span>
            </div>
        );
    }

    let train_list: ModelTrain[] = [];
    try {
        train_list = await request(
            `/models?company_id=${company_id}&model_id=${model_id}&limit=200`,
            model_list_schema,
        ).then((_page) => _page.items);
    } catch {
        train_list = [];
    }

    const newest = train_list[0];

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
            <div className="flex items-start gap-3">
                <div className="flex min-w-0 flex-col">
                    <h2 className="truncate text-lg font-semibold">{model.model_name}</h2>
                    <span className="text-base-content/40 truncate font-mono text-xs">{model.id}</span>
                </div>
                <form action={delete_ai_model} className="ml-auto shrink-0">
                    <input type="hidden" name="id" value={model.id} />
                    <button type="submit" className="btn btn-xs btn-error btn-outline">
                        Delete
                    </button>
                </form>
            </div>

            {error && (
                <div role="alert" className="alert alert-error rounded-box">
                    <span>{error}</span>
                </div>
            )}

            <div className="flex gap-3 overflow-x-auto pb-1">
                <StatCard label="Code" value={model.model_code.trim() || "—"} />
                <StatCard label="Artifacts" value={String(train_list.length)} />
                <StatCard label="Newest train" value={newest ? format_train_time(newest.total_train_time_ms) : "—"} />
            </div>

            <Tabs base={base} current={current} tabs={TABS} />

            <div className="min-h-0 flex-1 overflow-y-auto">
                {current === "settings" && (
                    <form action={update_ai_model} className="flex max-w-md flex-col gap-4">
                        <input type="hidden" name="id" value={model.id} />
                        <input type="hidden" name="return_to" value={`${base}?tab=settings`} />
                        <div className="flex flex-col gap-1.5">
                            <label className="text-base-content/70 text-sm font-medium">Code</label>
                            <input
                                name="model_code"
                                required
                                defaultValue={model.model_code}
                                className="input input-bordered w-full"
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-base-content/70 text-sm font-medium">Name</label>
                            <input
                                name="model_name"
                                required
                                defaultValue={model.model_name}
                                className="input input-bordered w-full"
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-base-content/70 text-sm font-medium">Base path</label>
                            <input
                                name="model_base_path"
                                required
                                defaultValue={model.model_base_path}
                                className="input input-bordered w-full"
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-base-content/70 text-sm font-medium">Description</label>
                            <textarea
                                name="description"
                                required
                                defaultValue={model.description}
                                className="textarea textarea-bordered w-full"
                            />
                        </div>
                        <button type="submit" className="btn btn-primary mt-2">
                            Save model
                        </button>
                    </form>
                )}

                {current === "trains" && (
                    <div className="flex flex-col gap-4">
                        <p className="text-base-content/60 text-sm">
                            Each id below is the <code>model_train_id</code> passed to POST /processes.
                        </p>

                        <div className="flex flex-col gap-3">
                            {train_list.length === 0 && (
                                <span className="text-base-content/50 py-4 text-sm">
                                    No trained artifacts for this model.
                                </span>
                            )}

                            {train_list.map((_train) => (
                                <div key={_train.id} className="bg-base-300 rounded-box flex flex-col gap-3 p-4">
                                    <div className="flex items-center justify-between gap-2">
                                        <code className="text-primary truncate font-mono text-sm">
                                            {_train.model_path}
                                        </code>
                                        <form action={delete_model_train}>
                                            <input type="hidden" name="id" value={_train.id} />
                                            <input type="hidden" name="return_to" value={`${base}?tab=trains`} />
                                            <button type="submit" className="btn btn-xs btn-error btn-outline">
                                                Delete
                                            </button>
                                        </form>
                                    </div>
                                    <form action={update_model_train} className="grid gap-2 md:grid-cols-2">
                                        <input type="hidden" name="id" value={_train.id} />
                                        <input type="hidden" name="model_id" value={_train.model_id} />
                                        <input type="hidden" name="return_to" value={`${base}?tab=trains`} />
                                        <input
                                            name="model_path"
                                            required
                                            defaultValue={_train.model_path}
                                            placeholder="Model path"
                                            className="input input-bordered input-sm w-full"
                                        />
                                        <input
                                            name="total_train_time_ms"
                                            type="number"
                                            min={0}
                                            defaultValue={_train.total_train_time_ms}
                                            placeholder="Train time (ms)"
                                            className="input input-bordered input-sm w-full"
                                        />
                                        <textarea
                                            name="model_config"
                                            defaultValue={JSON.stringify(_train.config ?? {}, null, 2)}
                                            className="textarea textarea-bordered textarea-sm w-full font-mono md:col-span-2"
                                        />
                                        <button type="submit" className="btn btn-sm btn-primary md:col-span-2">
                                            Save artifact
                                        </button>
                                    </form>
                                </div>
                            ))}
                        </div>

                        <div className="border-base-300 flex flex-col gap-2 border-t pt-4">
                            <span className="text-base-content/60 text-xs font-medium tracking-wide uppercase">
                                New artifact
                            </span>
                            <form action={create_model_train} className="grid gap-2 md:grid-cols-2">
                                <input type="hidden" name="model_id" value={model.id} />
                                <input type="hidden" name="return_to" value={`${base}?tab=trains`} />
                                <input
                                    name="model_path"
                                    required
                                    placeholder="Model path"
                                    className="input input-bordered input-sm w-full"
                                />
                                <input
                                    name="total_train_time_ms"
                                    type="number"
                                    min={0}
                                    defaultValue={0}
                                    placeholder="Train time (ms)"
                                    className="input input-bordered input-sm w-full"
                                />
                                <textarea
                                    name="model_config"
                                    defaultValue="{}"
                                    placeholder='{"threshold": 0.5}'
                                    className="textarea textarea-bordered textarea-sm w-full font-mono md:col-span-2"
                                />
                                <button type="submit" className="btn btn-sm btn-primary md:col-span-2">
                                    Create artifact
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {current === "pipeline" && (
                    <div className="flex flex-col gap-3">
                        {/* <div role="alert" className="alert alert-warning rounded-box">
                            <span>
                                <code>/pipelines</code> exists in the API but currently returns 500 — the{" "}
                                <code>pipeline</code> and <code>pipeline_step</code> tables have not been created yet.
                                This ordering is local to the page and is lost on refresh. See FRONTEND.md.
                            </span>
                        </div> */}
                        <Pipeline
                            steps={train_list.map((_train) => ({
                                id: _train.id,
                                label: _train.model_path,
                            }))}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
