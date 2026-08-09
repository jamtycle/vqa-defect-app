"use server";

import { z } from "zod";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { company_id } from "@/lib/env";
import { part_schema, type Part } from "@/lib/schemas";
import type { Json } from "@/types/database.types";

export async function getParts(): Promise<Part[]> {
    const client = createClient(await cookies());
    const { data, error } = await client
        .from("part")
        .select("*")
        .eq("company_id", company_id)
        .is("deleted_at", null)
        .order("part_name");
    if (error) throw new Error(error.message);
    return z.array(part_schema).parse(data);
}

export async function getPart(_id: string): Promise<Part | null> {
    const client = createClient(await cookies());
    const { data, error } = await client
        .from("part")
        .select("*")
        .eq("id", _id)
        .is("deleted_at", null)
        .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? part_schema.parse(data) : null;
}

export async function createPart(_fields: { part_name: string; pipeline_id: string; config: Json }): Promise<Part> {
    const client = createClient(await cookies());
    const { data, error } = await client
        .from("part")
        .insert({ ..._fields, company_id })
        .select()
        .single();
    if (error) throw new Error(error.message);
    return part_schema.parse(data);
}

export async function updatePart(
    _id: string,
    _fields: Partial<{ part_name: string; pipeline_id: string | null; config: Json; enable: boolean }>,
): Promise<Part> {
    const client = createClient(await cookies());
    const { data, error } = await client.from("part").update(_fields).eq("id", _id).select().single();
    if (error) throw new Error(error.message);
    return part_schema.parse(data);
}
