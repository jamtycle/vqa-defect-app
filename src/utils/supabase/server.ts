import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabase_key, supabase_url } from "@/lib/env";
import type { Database } from "@/types/database.types";

export const createClient = (cookieStore: Awaited<ReturnType<typeof cookies>>) => {
    return createServerClient<Database>(supabase_url, supabase_key, {
        cookies: {
            getAll() {
                return cookieStore.getAll();
            },
            setAll(cookiesToSet) {
                try {
                    cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
                } catch {
                    return;
                }
            },
        },
    });
};
