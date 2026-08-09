"use server";

import { z } from "zod";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { company_id } from "@/lib/env";
import { pipeline_schema, pipeline_step_schema, type Pipeline, type PipelineDetail, type PipelineStep } from "@/lib/schemas";
import type { Json } from "@/types/database.types";

export async function getPipelines(): Promise<Pipeline[]> {
    const client = createClient(await cookies());
    const { data, error } = await client
        .from("pipeline")
        .select("*")
        .eq("company_id", company_id)
        .is("deleted_at", null)
        .order("name");
    if (error) throw new Error(error.message);
    return z.array(pipeline_schema).parse(data);
}

export async function getPipeline(_id: string): Promise<PipelineDetail | null> {
    const client = createClient(await cookies());
    const { data: pipeline, error } = await client
        .from("pipeline")
        .select("*")
        .eq("id", _id)
        .is("deleted_at", null)
        .maybeSingle();
    if (error) throw new Error(error.message);
    if (!pipeline) return null;

    const { data: steps, error: steps_error } = await client
        .from("pipeline_step")
        .select("*")
        .eq("pipeline_id", _id)
        .order("step_order");
    if (steps_error) throw new Error(steps_error.message);

    return { ...pipeline_schema.parse(pipeline), steps: z.array(pipeline_step_schema).parse(steps) };
}

export async function createPipeline(_fields: { name: string }): Promise<Pipeline> {
    const client = createClient(await cookies());
    const { data, error } = await client
        .from("pipeline")
        .insert({ ..._fields, company_id })
        .select()
        .single();
    if (error) throw new Error(error.message);
    return pipeline_schema.parse(data);
}

export async function updatePipeline(_id: string, _fields: Partial<{ name: string }>): Promise<Pipeline> {
    const client = createClient(await cookies());
    const { data, error } = await client.from("pipeline").update(_fields).eq("id", _id).select().single();
    if (error) throw new Error(error.message);
    return pipeline_schema.parse(data);
}

export async function deletePipeline(_id: string): Promise<void> {
    const client = createClient(await cookies());
    const { error } = await client
        .from("pipeline")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", _id);
    if (error) throw new Error(error.message);
}

export async function updatePipelineSteps(
    _pipeline_id: string,
    _steps: { model_id: string; step_order: number; config: Json }[],
): Promise<PipelineStep[]> {
    const client = createClient(await cookies());

    const { error: delete_error } = await client.from("pipeline_step").delete().eq("pipeline_id", _pipeline_id);
    if (delete_error) throw new Error(delete_error.message);

    if (_steps.length === 0) return [];

    const { data, error } = await client
        .from("pipeline_step")
        .insert(_steps.map((_step) => ({ ..._step, pipeline_id: _pipeline_id })))
        .select();
    if (error) throw new Error(error.message);
    return z.array(pipeline_step_schema).parse(data);
}
