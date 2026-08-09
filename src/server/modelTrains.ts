"use server";

import { z } from "zod";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { company_id } from "@/lib/env";
import { model_train_schema, type ModelTrain } from "@/lib/schemas";
import type { Json } from "@/types/database.types";

export async function getModelTrains(_model_id: string): Promise<ModelTrain[]> {
    const client = createClient(await cookies());
    const { data, error } = await client
        .from("ai_model_train")
        .select("*")
        .eq("model_id", _model_id)
        .is("deleted_at", null)
        .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return z.array(model_train_schema).parse(data);
}

export async function createModelTrain(_fields: {
    model_id: string;
    model_path: string;
    model_config: Json;
    total_train_time_ms: number;
}): Promise<ModelTrain> {
    const client = createClient(await cookies());
    const { data, error } = await client
        .from("ai_model_train")
        .insert({ ..._fields, company_id })
        .select()
        .single();
    if (error) throw new Error(error.message);
    return model_train_schema.parse(data);
}

export async function updateModelTrain(
    _id: string,
    _fields: Partial<{ model_path: string; model_config: Json; total_train_time_ms: number }>,
): Promise<ModelTrain> {
    const client = createClient(await cookies());
    const { data, error } = await client.from("ai_model_train").update(_fields).eq("id", _id).select().single();
    if (error) throw new Error(error.message);
    return model_train_schema.parse(data);
}

export async function deleteModelTrain(_id: string): Promise<void> {
    const client = createClient(await cookies());
    const { error } = await client
        .from("ai_model_train")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", _id);
    if (error) throw new Error(error.message);
}
