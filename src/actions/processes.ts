"use server";

import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";

export async function getProcesses() {
    const client = createClient(await cookies());
    const { data, error } = await client.from("prediction_process").select("*").order("start_datetime", { ascending: false });
    if (error) throw error;
    return data;
}
