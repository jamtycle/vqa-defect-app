import { createBrowserClient } from "@supabase/ssr";
import { supabase_key, supabase_url } from "@/lib/env";
import type { Database } from "@/types/database.types";

export const createClient = () => createBrowserClient<Database>(supabase_url, supabase_key);
