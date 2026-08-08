import { notFound } from "next/navigation";
import { ApiError, error_message, request } from "@/lib/api-server";
import { company_id } from "@/lib/env";
import {
    ai_model_list_schema,
    model_list_schema,
    part_schema,
    sample_list_schema,
    train_job_list_schema,
    type AiModel,
    type ModelTrain,
    type Part,
    type Sample,
    type TrainJob,
} from "@/lib/schemas";
import StatCard from "@/components/stat-card";
import Tabs from "@/components/tabs";
import { update_part } from "@/app/(app)/parts/actions";
import Samples from "@/app/(app)/parts/[part_id]/samples";
import Training from "@/app/(app)/parts/[part_id]/training";

type Props = { params: Promise<{ part_id: string }>; searchParams: Promise<{ tab?: string; error?: string }> };

const TABS = [
    { key: "settings", label: "Settings" },
    { key: "samples", label: "Samples" },
    { key: "training", label: "Training" },
];

export default async function PartDetailPage({ params, searchParams }: Props) {
    const { part_id } = await params;
    const { tab, error } = await searchParams;
    const current = TABS.some((_tab) => _tab.key === tab) ? tab! : "settings";
    const base = `/parts/${part_id}`;

    let part: Part;
    try {
        part = await request(`/parts/${part_id}`, part_schema);
    } catch (_error) {
        if (_error instanceof ApiError && _error.status === 404) notFound();
        return (
            <div role="alert" className="alert alert-error rounded-box">
                <span>{error_message(_error)}</span>
            </div>
        );
    }

    let models: ModelTrain[] = [];
    try {
        models = await request(`/models?company_id=${company_id}&limit=200`, model_list_schema).then(
            (_page) => _page.items,
        );
    } catch {
        models = [];
    }

    let base_models: AiModel[] = [];
    try {
        base_models = await request(`/ai-models?limit=200`, ai_model_list_schema).then((_page) => _page.items);
    } catch {
        base_models = [];
    }

    let samples: Sample[] = [];
    let samples_error: string | null = null;
    try {
        samples = await request(`/parts/${part_id}/samples`, sample_list_schema).then((_page) => _page.items);
    } catch (_error) {
        samples_error = error_message(_error);
    }

    let train_jobs: TrainJob[] = [];
    let train_jobs_error: string | null = null;
    try {
        train_jobs = await request(`/parts/${part_id}/train?limit=50`, train_job_list_schema).then(
            (_page) => _page.items,
        );
    } catch (_error) {
        train_jobs_error = error_message(_error);
    }

    const model_label = models.find((_model) => _model.id === part.default_model_id)?.model_path ?? "—";

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
            <div className="flex items-start gap-3">
                <div className="flex min-w-0 flex-col">
                    <h2 className="truncate text-lg font-semibold">{part.part_name}</h2>
                    <span className="text-base-content/40 truncate font-mono text-xs">{part.id}</span>
                </div>
                <div className={`badge badge-sm ml-auto shrink-0 ${part.enable ? "badge-success" : "badge-ghost"}`}>
                    {part.enable ? "active" : "off"}
                </div>
            </div>

            {error && (
                <div role="alert" className="alert alert-error rounded-box">
                    <span>{error}</span>
                </div>
            )}

            <div className="flex gap-3 overflow-x-auto pb-1">
                <StatCard label="Samples" value={String(samples.length)} />
                <StatCard label="Default model" value={model_label} />
                <StatCard label="State" value={part.enable ? "enabled" : "disabled"} />
            </div>

            <Tabs base={base} current={current} tabs={TABS} />

            <div className="min-h-0 flex-1 overflow-y-auto">
                {current === "settings" && (
                    <div className="flex max-w-md flex-col gap-4">
                        <form action={update_part} className="flex flex-col gap-4">
                            <input type="hidden" name="part_id" value={part.id} />
                            <input type="hidden" name="return_to" value={`${base}?tab=settings`} />
                            <div className="flex flex-col gap-1.5">
                                <label className="text-base-content/70 text-sm font-medium">Part name</label>
                                <input
                                    name="part_name"
                                    required
                                    defaultValue={part.part_name}
                                    className="input input-bordered w-full"
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <label className="text-base-content/70 text-sm font-medium">Default model</label>
                                <select
                                    name="default_model_id"
                                    required
                                    defaultValue={part.default_model_id ?? ""}
                                    className="select w-full"
                                >
                                    <option value="" disabled>
                                        Default model
                                    </option>
                                    {models.map((_model) => (
                                        <option key={_model.id} value={_model.id}>
                                            {_model.model_path}
                                        </option>
                                    ))}
                                </select>
                                <span className="text-base-content/50 text-xs">
                                    Prefills the picker only. POST /processes still requires an explicit
                                    model_train_id.
                                </span>
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <label className="text-base-content/70 text-sm font-medium">Config</label>
                                <textarea
                                    name="config"
                                    defaultValue={JSON.stringify(part.config ?? {}, null, 2)}
                                    className="textarea textarea-bordered w-full font-mono"
                                />
                            </div>
                            <button type="submit" className="btn btn-primary mt-2">
                                Save part
                            </button>
                        </form>

                        <form action={update_part} className="border-base-300 border-t pt-4">
                            <input type="hidden" name="part_id" value={part.id} />
                            <input type="hidden" name="return_to" value={`${base}?tab=settings`} />
                            <input type="hidden" name="enable" value={part.enable ? "false" : "true"} />
                            <button type="submit" className="btn btn-sm btn-outline">
                                {part.enable ? "Disable part" : "Enable part"}
                            </button>
                            <span className="text-base-content/50 ml-3 text-xs">
                                Soft delete — there is no DELETE endpoint.
                            </span>
                        </form>
                    </div>
                )}

                {current === "samples" && <Samples part_id={part.id} initial={samples} initial_error={samples_error} />}

                {current === "training" && (
                    <Training
                        part_id={part.id}
                        models={base_models}
                        initial_jobs={train_jobs}
                        initial_error={train_jobs_error}
                    />
                )}
            </div>
        </div>
    );
}
