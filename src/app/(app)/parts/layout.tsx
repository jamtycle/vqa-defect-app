import Link from "next/link";
import { error_message } from "@/lib/api";
import { type Part, type Pipeline } from "@/lib/schemas";
import { getParts } from "@/server/parts";
import { getPipelines } from "@/server/pipelines";
import ListPanel, { type PanelItem } from "@/components/list-panel";
import { create_part } from "@/app/(app)/parts/actions";

export default async function PartsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    let parts: Part[] = [];
    let pipelines: Pipeline[] = [];
    let load_error: string | null = null;

    try {
        [parts, pipelines] = await Promise.all([getParts(), getPipelines()]);
    } catch (_error) {
        load_error = error_message(_error);
    }

    const items: PanelItem[] = parts.map((_part) => ({
        id: _part.id,
        href: `/parts/${_part.id}`,
        title: _part.part_name,
        subtitle: _part.id,
        badge: { label: _part.enable ? "active" : "off", tone: _part.enable ? "success" : "ghost" },
    }));

    return (
        <div className="flex h-full gap-4">
            <ListPanel
                title="Parts"
                add_label="+ Add part"
                add_modal_id="add_part_modal"
                items={items}
                empty="No parts yet. Add one to get started."
                error={load_error}
            />

            <input type="checkbox" id="add_part_modal" className="modal-toggle" />
            <div className="modal" role="dialog">
                <div className="modal-box">
                    <h3 className="mb-4 text-lg font-semibold">New part</h3>
                    <form action={create_part} className="flex flex-col gap-3">
                        <input type="hidden" name="return_to" value="/parts" />
                        <input
                            name="part_name"
                            required
                            placeholder="Part name"
                            className="input input-bordered w-full"
                        />
                        <select name="pipeline_id" required defaultValue="" className="select w-full">
                            <option value="" disabled>
                                Pipeline
                            </option>
                            {pipelines.map((_pipeline) => (
                                <option key={_pipeline.id} value={_pipeline.id}>
                                    {_pipeline.name}
                                </option>
                            ))}
                        </select>
                        <textarea
                            name="config"
                            defaultValue="{}"
                            placeholder='Per-part config JSON, e.g. {"threshold": 0.6}'
                            className="textarea textarea-bordered w-full font-mono"
                        />
                        <button type="submit" className="btn btn-primary">
                            Create part
                        </button>
                        <p className="text-base-content/50 text-xs">
                            Every part runs through one pipeline — its ordered sequence of models is what a process
                            against this part will run.{" "}
                            {pipelines.length === 0 && (
                                <>
                                    No pipelines exist yet —{" "}
                                    <Link href="/pipelines" className="link">
                                        create one
                                    </Link>{" "}
                                    first.
                                </>
                            )}
                        </p>
                    </form>
                </div>
                <label className="modal-backdrop" htmlFor="add_part_modal">
                    Close
                </label>
            </div>

            <div className="border-base-300 bg-base-200 flex min-h-0 flex-1 flex-col rounded-2xl border p-5">
                {children}
            </div>
        </div>
    );
}
