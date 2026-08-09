"use server";

import { z } from "zod";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { ai_model_schema, type AiModel } from "@/lib/schemas";

export async function getAIModels(): Promise<AiModel[]> {
    const client = createClient(await cookies());
    const { data, error } = await client.from("ai_model").select("*").is("deleted_at", null).order("model_name");
    if (error) throw new Error(error.message);
    return z.array(ai_model_schema).parse(data);
}

export async function getAIModel(_id: string): Promise<AiModel | null> {
    const client = createClient(await cookies());
    const { data, error } = await client.from("ai_model").select("*").eq("id", _id).maybeSingle();
    if (error) throw new Error(error.message);
    return data ? ai_model_schema.parse(data) : null;
}

export async function createAiModel(_fields: {
    model_code: string;
    model_name: string;
    description: string;
}): Promise<AiModel> {
    const client = createClient(await cookies());
    const { data, error } = await client.from("ai_model").insert(_fields).select().single();
    if (error) throw new Error(error.message);
    return ai_model_schema.parse(data);
}

export async function updateAiModel(
    _id: string,
    _fields: Partial<{ model_code: string; model_name: string; description: string }>,
): Promise<AiModel> {
    const client = createClient(await cookies());
    const { data, error } = await client.from("ai_model").update(_fields).eq("id", _id).select().single();
    if (error) throw new Error(error.message);
    return ai_model_schema.parse(data);
}

export async function deleteAiModel(_id: string): Promise<void> {
    const client = createClient(await cookies());
    const { error } = await client
        .from("ai_model")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", _id);
    if (error) throw new Error(error.message);
}
