import { notFound } from "next/navigation";
import { error_message, request } from "@/lib/api-server";
import {
    sample_list_schema,
    train_job_list_schema,
    type AiModel,
    type Part,
    type Pipeline,
    type Sample,
    type TrainJob,
} from "@/lib/schemas";
import { getPart } from "@/server/parts";
import { getPipelines } from "@/server/pipelines";
import { getAIModels } from "@/server/aiModels";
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

    let part: Part | null;
    try {
        part = await getPart(part_id);
    } catch (_error) {
        return (
            <div role="alert" className="alert alert-error rounded-box">
                <span>{error_message(_error)}</span>
            </div>
        );
    }
    if (!part) notFound();

    let pipelines: Pipeline[] = [];
    try {
        pipelines = await getPipelines();
    } catch {
        pipelines = [];
    }

    let base_models: AiModel[] = [];
    try {
        base_models = await getAIModels();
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

    const pipeline_label = pipelines.find((_pipeline) => _pipeline.id === part.pipeline_id)?.name ?? "-";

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
                <StatCard label="Pipeline" value={pipeline_label} />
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
                                <label className="text-base-content/70 text-sm font-medium">Pipeline</label>
                                <select
                                    name="pipeline_id"
                                    required
                                    defaultValue={part.pipeline_id ?? ""}
                                    className="select w-full"
                                >
                                    <option value="" disabled>
                                        Pipeline
                                    </option>
                                    {pipelines.map((_pipeline) => (
                                        <option key={_pipeline.id} value={_pipeline.id}>
                                            {_pipeline.name}
                                        </option>
                                    ))}
                                </select>
                                <span className="text-base-content/50 text-xs">
                                    The ordered sequence of models a process against this part will run.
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
                                Soft delete. There is no DELETE endpoint.
                            </span>
                        </form>
                    </div>
                )}

                {current === "samples" && <Samples part_id={part.id} initial={samples} initial_error={samples_error} />}

                {current === "training" && (
                    <Training
                        key={part.id}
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
