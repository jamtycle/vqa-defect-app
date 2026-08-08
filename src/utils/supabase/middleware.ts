import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { supabase_key, supabase_url } from "@/lib/env";
import type { Database } from "@/types/database.types";

export const createClient = async (request: NextRequest) => {
    let response = NextResponse.next({ request });

    const supabase = createServerClient<Database>(supabase_url, supabase_key, {
        cookies: {
            getAll() {
                return request.cookies.getAll();
            },
            setAll(cookiesToSet) {
                cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
                response = NextResponse.next({ request });
                cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
            },
        },
    });

    const { data } = await supabase.auth.getClaims();

    return { response, claims: data?.claims ?? null };
};
