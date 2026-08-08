"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { error_message, patch_json, post_json } from "@/lib/api-server";
import { company_id } from "@/lib/env";
import { create_part_form_schema, part_schema, update_part_form_schema } from "@/lib/schemas";

const return_path = (_form_data: FormData) => {
    const raw = _form_data.get("return_to");
    return typeof raw === "string" && raw.startsWith("/") ? raw : "/parts";
};

const fail = (_target: string, _message: string) => {
    const [path, query] = _target.split("?");
    const params = new URLSearchParams(query);
    params.set("error", _message);
    redirect(`${path}?${params.toString()}`);
};

const done = (_target: string) => {
    revalidatePath("/parts", "layout");
    redirect(_target);
};

export const create_part = async (_form_data: FormData) => {
    const target = return_path(_form_data);
    const parsed = create_part_form_schema.safeParse(Object.fromEntries(_form_data));
    if (!parsed.success) fail(target, parsed.error.issues.map((_issue) => _issue.message).join(" "));
    else {
        let created;
        try {
            created = await post_json("/parts", part_schema, { ...parsed.data, company_id });
        } catch (_error) {
            fail(target, error_message(_error));
        }
        if (created) done(`/parts/${created.id}`);
    }
    done(target);
};

export const update_part = async (_form_data: FormData) => {
    const target = return_path(_form_data);
    const parsed = update_part_form_schema.safeParse(Object.fromEntries(_form_data));
    if (!parsed.success) fail(target, parsed.error.issues.map((_issue) => _issue.message).join(" "));
    else {
        const { part_id, ...fields } = parsed.data;
        const body = Object.fromEntries(Object.entries(fields).filter(([, _value]) => _value !== undefined));
        try {
            await patch_json(`/parts/${part_id}`, part_schema, body);
        } catch (_error) {
            fail(target, error_message(_error));
        }
    }
    done(target);
};
