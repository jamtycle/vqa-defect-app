import type { z } from "zod";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import {
    patch_json as base_patch,
    post_json as base_post,
    put_json as base_put,
    request as base_request,
} from "@/lib/api";

export { ApiError, error_message } from "@/lib/api";

const access_token = async () => {
    const supabase = createClient(await cookies());
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
};

export const request = async <T>(_path: string, _schema: z.ZodType<T>, _init?: RequestInit) =>
    base_request(_path, _schema, _init, await access_token());

export const post_json = async <T>(_path: string, _schema: z.ZodType<T>, _body: unknown) =>
    base_post(_path, _schema, _body, await access_token());

export const patch_json = async <T>(_path: string, _schema: z.ZodType<T>, _body: unknown) =>
    base_patch(_path, _schema, _body, await access_token());

export const put_json = async <T>(_path: string, _schema: z.ZodType<T>, _body: unknown) =>
    base_put(_path, _schema, _body, await access_token());
