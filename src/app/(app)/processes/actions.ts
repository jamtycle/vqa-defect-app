"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { error_message, post_json } from "@/lib/api-server";
import { create_process_form_schema, process_schema, process_stop_schema } from "@/lib/schemas";

const return_path = (_form_data: FormData) => {
    const raw = _form_data.get("return_to");
    return typeof raw === "string" && raw.startsWith("/") ? raw : "/processes";
};

const fail = (_target: string, _message: string) => {
    const [path, query] = _target.split("?");
    const params = new URLSearchParams(query);
    params.set("error", _message);
    redirect(`${path}?${params.toString()}`);
};

const done = (_target: string) => {
    revalidatePath("/processes", "layout");
    redirect(_target);
};

export const create_process = async (_form_data: FormData) => {
    const target = return_path(_form_data);
    const parsed = create_process_form_schema.safeParse(Object.fromEntries(_form_data));
    if (!parsed.success) fail(target, parsed.error.issues.map((_issue) => _issue.message).join(" "));
    else {
        const { start_date, ...fields } = parsed.data;
        let created;
        try {
            created = await post_json("/processes", process_schema, {
                ...fields,
                start_date: new Date(start_date).toISOString(),
            });
        } catch (_error) {
            fail(target, error_message(_error));
        }
        if (created) done(`/processes/${created.id}`);
    }
    done(target);
};

export const stop_process = async (_form_data: FormData) => {
    const target = return_path(_form_data);
    const process_id = String(_form_data.get("process_id") ?? "");
    try {
        await post_json(`/processes/${process_id}/stop`, process_stop_schema, {});
    } catch (_error) {
        fail(target, error_message(_error));
    }
    done(target);
};
