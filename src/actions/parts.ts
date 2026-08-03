"use server";

import { TablesInsert, TablesUpdate } from "@/types/database.types";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";

export async function getParts() {
    const client = createClient(await cookies());
    const { data, error } = await client.from("part").select("*");
    if (error) throw error;
    return data;
}

export async function createPart(input: TablesInsert<"part">) {
    const client = createClient(await cookies());
    const { data, error } = await client.from("part").insert(input);
    if (error) throw error;
    return data;
}

export async function updatePart(input: TablesUpdate<"part">, id: string) {
    const client = createClient(await cookies());
    const { data, error } = await client.from("part").update(input).eq("id", id);
    if (error) throw error;
    return data;
}

export async function deletePart(id: string) {
    const client = createClient(await cookies());
    const { data, error } = await client.from("part").delete({ count: "exact" }).eq("id", id);
    if (error) throw error;
    return data;
}

export async function getPartModelTrain(modelTrainId: string) {
    const client = createClient(await cookies());
    const { data, error } = await client
        .from("ai_model_train")
        .select("*, ai_model(*)")
        .eq("id", modelTrainId)
        .single();
    if (error) throw error;
    return data;
}
