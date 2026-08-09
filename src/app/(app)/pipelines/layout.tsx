import { error_message } from "@/lib/api";
import { type Pipeline } from "@/lib/schemas";
import { getPipelines } from "@/server/pipelines";
import ListPanel, { type PanelItem } from "@/components/list-panel";
import { create_pipeline } from "@/app/(app)/pipelines/actions";

export default async function PipelinesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    let pipelines: Pipeline[] = [];
    let load_error: string | null = null;

    try {
        pipelines = await getPipelines();
    } catch (_error) {
        load_error = error_message(_error);
    }

    const items: PanelItem[] = pipelines.map((_pipeline) => ({
        id: _pipeline.id,
        href: `/pipelines/${_pipeline.id}`,
        title: _pipeline.name,
        subtitle: _pipeline.id,
        badge: null,
    }));

    return (
        <div className="flex h-full gap-4">
            <ListPanel
                title="Pipelines"
                add_label="+ Add pipeline"
                add_modal_id="add_pipeline_modal"
                items={items}
                empty="No pipelines yet. Add one to get started."
                error={load_error}
            />

            <input type="checkbox" id="add_pipeline_modal" className="modal-toggle" />
            <div className="modal" role="dialog">
                <div className="modal-box">
                    <h3 className="mb-4 text-lg font-semibold">New pipeline</h3>
                    <form action={create_pipeline} className="flex flex-col gap-3">
                        <input type="hidden" name="return_to" value="/pipelines" />
                        <input name="name" required placeholder="Name" className="input input-bordered w-full" />
                        <button type="submit" className="btn btn-primary">
                            Create pipeline
                        </button>
                    </form>
                </div>
                <label className="modal-backdrop" htmlFor="add_pipeline_modal">
                    Close
                </label>
            </div>

            <div className="border-base-300 bg-base-200 flex min-h-0 flex-1 flex-col rounded-2xl border p-5">
                {children}
            </div>
        </div>
    );
}
