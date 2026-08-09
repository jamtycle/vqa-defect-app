import { notFound } from "next/navigation";
import { error_message } from "@/lib/api";
import { type PipelineDetail } from "@/lib/schemas";
import { getPipeline } from "@/server/pipelines";
import StatCard from "@/components/stat-card";
import Tabs from "@/components/tabs";
import { delete_pipeline, update_pipeline } from "@/app/(app)/pipelines/actions";
import StepsEditor from "@/app/(app)/pipelines/steps-editor";

type Props = { params: Promise<{ pipeline_id: string }>; searchParams: Promise<{ tab?: string; error?: string }> };

const TABS = [
    { key: "settings", label: "Settings" },
    { key: "steps", label: "Steps" },
];

export default async function PipelineDetailPage({ params, searchParams }: Props) {
    const { pipeline_id } = await params;
    const { tab, error } = await searchParams;
    const current = TABS.some((_tab) => _tab.key === tab) ? tab! : "settings";
    const base = `/pipelines/${pipeline_id}`;

    let pipeline: PipelineDetail | null;
    try {
        pipeline = await getPipeline(pipeline_id);
    } catch (_error) {
        return (
            <div role="alert" className="alert alert-error rounded-box">
                <span>{error_message(_error)}</span>
            </div>
        );
    }
    if (!pipeline) notFound();

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
            <div className="flex items-start gap-3">
                <div className="flex min-w-0 flex-col">
                    <h2 className="truncate text-lg font-semibold">{pipeline.name}</h2>
                    <span className="text-base-content/40 truncate font-mono text-xs">{pipeline.id}</span>
                </div>
                <form action={delete_pipeline} className="ml-auto shrink-0">
                    <input type="hidden" name="id" value={pipeline.id} />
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
                <StatCard label="Steps" value={String(pipeline.steps.length)} />
            </div>

            <Tabs base={base} current={current} tabs={TABS} />

            <div className="min-h-0 flex-1 overflow-y-auto">
                {current === "settings" && (
                    <form action={update_pipeline} className="flex max-w-md flex-col gap-4">
                        <input type="hidden" name="id" value={pipeline.id} />
                        <input type="hidden" name="return_to" value={`${base}?tab=settings`} />
                        <div className="flex flex-col gap-1.5">
                            <label className="text-base-content/70 text-sm font-medium">Name</label>
                            <input
                                name="name"
                                required
                                defaultValue={pipeline.name}
                                className="input input-bordered w-full"
                            />
                        </div>
                        <button type="submit" className="btn btn-primary mt-2">
                            Save pipeline
                        </button>
                    </form>
                )}

                {current === "steps" && <StepsEditor pipeline_id={pipeline.id} initial_steps={pipeline.steps} />}
            </div>
        </div>
    );
}
