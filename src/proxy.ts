import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/middleware";

export const proxy = async (request: NextRequest) => {
    const { response, claims } = await createClient(request);
    const { pathname } = request.nextUrl;

    if (!claims && !pathname.startsWith("/auth")) {
        const target = new URL("/auth/login", request.nextUrl.origin);
        target.search = `?redirect_to=${encodeURIComponent(pathname + request.nextUrl.search)}`;
        return NextResponse.redirect(target);
    }

    if (claims && pathname.startsWith("/auth/login")) {
        return NextResponse.redirect(new URL("/processes", request.nextUrl.origin));
    }

    return response;
};

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico)$).*)"],
};
