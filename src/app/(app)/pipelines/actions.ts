"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { error_message } from "@/lib/api";
import { create_pipeline_form_schema, update_pipeline_form_schema } from "@/lib/schemas";
import { createPipeline, deletePipeline, updatePipeline } from "@/server/pipelines";

const return_path = (_form_data: FormData) => {
    const raw = _form_data.get("return_to");
    return typeof raw === "string" && raw.startsWith("/") ? raw : "/pipelines";
};

const fail = (_target: string, _message: string) => {
    const [path, query] = _target.split("?");
    const params = new URLSearchParams(query);
    params.set("error", _message);
    redirect(`${path}?${params.toString()}`);
};

const done = (_target: string) => {
    revalidatePath("/pipelines", "layout");
    redirect(_target);
};

export const create_pipeline = async (_form_data: FormData) => {
    const target = return_path(_form_data);
    const parsed = create_pipeline_form_schema.safeParse(Object.fromEntries(_form_data));
    if (!parsed.success) fail(target, parsed.error.issues.map((_issue) => _issue.message).join(" "));
    else {
        let created;
        try {
            created = await createPipeline(parsed.data);
        } catch (_error) {
            fail(target, error_message(_error));
        }
        if (created) done(`/pipelines/${created.id}`);
    }
    done(target);
};

export const update_pipeline = async (_form_data: FormData) => {
    const target = return_path(_form_data);
    const parsed = update_pipeline_form_schema.safeParse(Object.fromEntries(_form_data));
    if (!parsed.success) fail(target, parsed.error.issues.map((_issue) => _issue.message).join(" "));
    else {
        const { id, ...fields } = parsed.data;
        try {
            await updatePipeline(id, fields);
        } catch (_error) {
            fail(target, error_message(_error));
        }
    }
    done(target);
};

export const delete_pipeline = async (_form_data: FormData) => {
    const id = String(_form_data.get("id") ?? "");
    try {
        await deletePipeline(id);
    } catch (_error) {
        fail("/pipelines", error_message(_error));
    }
    done("/pipelines");
};
