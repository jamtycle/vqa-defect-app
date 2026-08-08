import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { sign_out } from "@/app/auth/actions";
import Shell from "@/app/(app)/shell";

export default async function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    const supabase = createClient(await cookies());
    const { data } = await supabase.auth.getClaims();
    const email = typeof data?.claims?.email === "string" ? data.claims.email : null;

    return (
        <Shell email={email} sign_out={sign_out}>
            {children}
        </Shell>
    );
}
