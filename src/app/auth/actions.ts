"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import { sign_in_form_schema } from "@/lib/schemas";

const back_to_login = (_message: string, _redirect_to: string) => {
    const params = new URLSearchParams({ error: _message });
    if (_redirect_to) params.set("redirect_to", _redirect_to);
    redirect(`/auth/login?${params.toString()}`);
};

export const sign_in = async (_form_data: FormData) => {
    const raw_redirect = _form_data.get("redirect_to");
    const redirect_to = typeof raw_redirect === "string" && raw_redirect.startsWith("/") ? raw_redirect : "";

    const parsed = sign_in_form_schema.safeParse(Object.fromEntries(_form_data));
    if (!parsed.success) back_to_login(parsed.error.issues.map((_issue) => _issue.message).join(" "), redirect_to);
    else {
        const supabase = createClient(await cookies());
        const { error } = await supabase.auth.signInWithPassword(parsed.data);
        if (error) back_to_login(error.message, redirect_to);
    }

    revalidatePath("/", "layout");
    redirect(redirect_to || "/processes");
};

export const sign_out = async () => {
    const supabase = createClient(await cookies());
    await supabase.auth.signOut();
    revalidatePath("/", "layout");
    redirect("/auth/login");
};
