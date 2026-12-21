import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = request.nextUrl.searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const destination = new URL(next, request.url);
      const safePath = next.startsWith("/") && destination.origin === request.nextUrl.origin
        ? destination
        : new URL("/dashboard", request.url);
      return NextResponse.redirect(safePath);
    }
  }

  return NextResponse.redirect(new URL("/login?error=Unable%20to%20confirm%20your%20sign-in", request.url));
}
