import { error_message, request } from "@/lib/api-server";
import { company_id } from "@/lib/env";
import { format_date } from "@/lib/format";
import {
    model_list_schema,
    part_page_schema,
    process_list_schema,
    type ModelTrain,
    type Part,
    type Process,
} from "@/lib/schemas";
import ListPanel, { type PanelItem } from "@/components/list-panel";
import { create_process } from "@/app/(app)/processes/actions";

export default async function ProcessesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    let processes: Process[] = [];
    let parts: Part[] = [];
    let models: ModelTrain[] = [];
    let load_error: string | null = null;

    try {
        [processes, parts, models] = await Promise.all([
            request(`/processes?limit=200`, process_list_schema).then((_page) => _page.items),
            request(`/parts?company_id=${company_id}&limit=200`, part_page_schema).then((_page) => _page.items),
            request(`/models?company_id=${company_id}&limit=200`, model_list_schema).then((_page) => _page.items),
        ]);
    } catch (_error) {
        load_error = error_message(_error);
    }

    const items: PanelItem[] = processes.map((_process) => ({
        id: _process.id,
        href: `/processes/${_process.id}`,
        title: _process.name ?? "Unnamed process",
        subtitle: format_date(_process.start_datetime),
        badge: _process.end_datetime
            ? { label: "done", tone: "ghost" }
            : { label: "running", tone: "success" },
    }));

    return (
        <div className="flex h-full gap-4">
            <ListPanel
                title="Processes"
                add_label="+ Add process"
                add_modal_id="add_process_modal"
                items={items}
                empty="No processes yet. Add one to get started."
                error={load_error}
            />

            <input type="checkbox" id="add_process_modal" className="modal-toggle" />
            <div className="modal" role="dialog">
                <div className="modal-box">
                    <h3 className="mb-4 text-lg font-semibold">New process</h3>
                    <form action={create_process} className="flex flex-col gap-3">
                        <input type="hidden" name="return_to" value="/processes" />
                        <select name="part_id" required defaultValue="" className="select w-full">
                            <option value="" disabled>
                                Part
                            </option>
                            {parts.map((_part) => (
                                <option key={_part.id} value={_part.id}>
                                    {_part.part_name}
                                </option>
                            ))}
                        </select>
                        <select name="model_train_id" required defaultValue="" className="select w-full">
                            <option value="" disabled>
                                Trained model
                            </option>
                            {models.map((_model) => (
                                <option key={_model.id} value={_model.id}>
                                    {_model.model_path}
                                </option>
                            ))}
                        </select>
                        <input
                            name="name"
                            required
                            placeholder="Process name"
                            className="input input-bordered w-full"
                        />
                        <input name="start_date" type="datetime-local" required className="input input-bordered w-full" />
                        <input
                            name="frequency_ms"
                            type="number"
                            min={1}
                            defaultValue={1000}
                            placeholder="Camera frequency (ms)"
                            className="input input-bordered w-full"
                        />
                        <button type="submit" className="btn btn-primary">
                            Create process
                        </button>
                        <p className="text-base-content/50 text-xs">
                            The model is not loaded here — it compiles lazily on the first image upload (or camera
                            attach), so a bad <code>model_train_id</code> only surfaces then.
                        </p>
                    </form>
                </div>
                <label className="modal-backdrop" htmlFor="add_process_modal">
                    Close
                </label>
            </div>

            <div className="border-base-300 bg-base-200 flex min-h-0 flex-1 flex-col rounded-2xl border p-5">
                {children}
            </div>
        </div>
    );
}
