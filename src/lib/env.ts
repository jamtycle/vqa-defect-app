import { z } from "zod";

const schema = z.object({
    NEXT_PUBLIC_SUPABASE_URL: z.url(),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
    NEXT_PUBLIC_API_URL: z.url(),
    NEXT_PUBLIC_COMPANY_ID: z.uuid(),
});

const parsed = schema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_COMPANY_ID: process.env.NEXT_PUBLIC_COMPANY_ID,
});

if (!parsed.success) {
    throw new Error(`Invalid environment. Check .env.local against .env.example:\n${z.prettifyError(parsed.error)}`);
}

export const env = parsed.data;
export const api_url = parsed.data.NEXT_PUBLIC_API_URL.replace(/\/$/, "");
export const company_id = parsed.data.NEXT_PUBLIC_COMPANY_ID;
export const supabase_url = parsed.data.NEXT_PUBLIC_SUPABASE_URL;
export const supabase_key = parsed.data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
