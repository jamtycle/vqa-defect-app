"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { error_message, patch_json, post_json, request } from "@/lib/api-server";
import { company_id } from "@/lib/env";
import {
    ai_model_schema,
    create_ai_model_form_schema,
    create_model_train_form_schema,
    model_train_schema,
    soft_delete_schema,
    update_ai_model_form_schema,
    update_model_train_form_schema,
} from "@/lib/schemas";

const issues = (_error: { issues: { message: string }[] }) =>
    _error.issues.map((_issue) => _issue.message).join(" ");

const return_path = (_form_data: FormData) => {
    const raw = _form_data.get("return_to");
    return typeof raw === "string" && raw.startsWith("/") ? raw : "/models";
};

const fail = (_target: string, _message: string) => {
    const [path, query] = _target.split("?");
    const params = new URLSearchParams(query);
    params.set("error", _message);
    redirect(`${path}?${params.toString()}`);
};

const done = (_target: string) => {
    revalidatePath("/models", "layout");
    redirect(_target);
};

export const create_ai_model = async (_form_data: FormData) => {
    const target = return_path(_form_data);
    const parsed = create_ai_model_form_schema.safeParse(Object.fromEntries(_form_data));
    if (!parsed.success) fail(target, issues(parsed.error));
    else {
        let created;
        try {
            created = await post_json("/ai-models", ai_model_schema, parsed.data);
        } catch (_error) {
            fail(target, error_message(_error));
        }
        if (created) done(`/models/${created.id}`);
    }
    done(target);
};

export const update_ai_model = async (_form_data: FormData) => {
    const target = return_path(_form_data);
    const parsed = update_ai_model_form_schema.safeParse(Object.fromEntries(_form_data));
    if (!parsed.success) fail(target, issues(parsed.error));
    else {
        const { id, ...fields } = parsed.data;
        try {
            await patch_json(`/ai-models/${id}`, ai_model_schema, fields);
        } catch (_error) {
            fail(target, error_message(_error));
        }
    }
    done(target);
};

export const delete_ai_model = async (_form_data: FormData) => {
    const id = String(_form_data.get("id") ?? "");
    try {
        await request(`/ai-models/${id}`, soft_delete_schema, { method: "DELETE" });
    } catch (_error) {
        fail("/models", error_message(_error));
    }
    done("/models");
};

export const create_model_train = async (_form_data: FormData) => {
    const target = return_path(_form_data);
    const parsed = create_model_train_form_schema.safeParse(Object.fromEntries(_form_data));
    if (!parsed.success) fail(target, issues(parsed.error));
    else {
        const { model_config, ...fields } = parsed.data;
        try {
            await post_json("/models", model_train_schema, { ...fields, company_id, config: model_config });
        } catch (_error) {
            fail(target, error_message(_error));
        }
    }
    done(target);
};

export const update_model_train = async (_form_data: FormData) => {
    const target = return_path(_form_data);
    const parsed = update_model_train_form_schema.safeParse(Object.fromEntries(_form_data));
    if (!parsed.success) fail(target, issues(parsed.error));
    else {
        const { id, model_config, model_id: _model_id, ...fields } = parsed.data;
        try {
            await patch_json(`/models/${id}`, model_train_schema, { ...fields, config: model_config });
        } catch (_error) {
            fail(target, error_message(_error));
        }
    }
    done(target);
};

export const delete_model_train = async (_form_data: FormData) => {
    const target = return_path(_form_data);
    const id = String(_form_data.get("id") ?? "");
    try {
        await request(`/models/${id}`, soft_delete_schema, { method: "DELETE" });
    } catch (_error) {
        fail(target, error_message(_error));
    }
    done(target);
};
