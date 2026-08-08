import { error_message, request } from "@/lib/api-server";
import { ai_model_list_schema, type AiModel } from "@/lib/schemas";
import ListPanel, { type PanelItem } from "@/components/list-panel";
import { create_ai_model } from "@/app/(app)/models/actions";

export default async function ModelsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    let models: AiModel[] = [];
    let load_error: string | null = null;

    try {
        models = await request(`/ai-models?limit=200`, ai_model_list_schema).then((_page) => _page.items);
    } catch (_error) {
        load_error = error_message(_error);
    }

    const items: PanelItem[] = models.map((_model) => ({
        id: _model.id,
        href: `/models/${_model.id}`,
        title: _model.model_name,
        subtitle: _model.model_code.trim() || _model.id,
        badge: null,
    }));

    return (
        <div className="flex h-full gap-4">
            <ListPanel
                title="Models"
                add_label="+ Add model"
                add_modal_id="add_model_modal"
                items={items}
                empty="No models yet. Add one to get started."
                error={load_error}
            />

            <input type="checkbox" id="add_model_modal" className="modal-toggle" />
            <div className="modal" role="dialog">
                <div className="modal-box">
                    <h3 className="mb-4 text-lg font-semibold">New base model</h3>
                    <form action={create_ai_model} className="flex flex-col gap-3">
                        <input type="hidden" name="return_to" value="/models" />
                        <input name="model_code" required placeholder="Code" className="input input-bordered w-full" />
                        <input name="model_name" required placeholder="Name" className="input input-bordered w-full" />
                        <input
                            name="model_base_path"
                            required
                            placeholder="Base path"
                            className="input input-bordered w-full"
                        />
                        <textarea
                            name="description"
                            required
                            placeholder="Description"
                            className="textarea textarea-bordered w-full"
                        />
                        <button type="submit" className="btn btn-primary">
                            Create model
                        </button>
                    </form>
                </div>
                <label className="modal-backdrop" htmlFor="add_model_modal">
                    Close
                </label>
            </div>

            <div className="border-base-300 bg-base-200 flex min-h-0 flex-1 flex-col rounded-2xl border p-5">
                {children}
            </div>
        </div>
    );
}
