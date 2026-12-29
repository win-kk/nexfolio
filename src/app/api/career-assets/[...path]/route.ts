import { NextResponse } from "next/server";
import { CAREER_ASSETS_BUCKET } from "@/lib/media";
import { createPublicClient } from "@/lib/supabase/public-server";
import { createClient } from "@/lib/supabase/server";

type RouteProps = { params: Promise<{ path: string[] }> };

function safeStoragePath(parts: string[]): string | null {
  if (!parts.length) return null;
  if (parts.some((part) => !part || part === "." || part === ".." || part.includes("\\"))) return null;
  return parts.join("/");
}

export async function GET(_request: Request, { params }: RouteProps) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return new NextResponse("Not found", { status: 404 });
  }

  const { path } = await params;
  const storagePath = safeStoragePath(path);
  if (!storagePath) return new NextResponse("Not found", { status: 404 });

  try {
    const ownerClient = await createClient();
    const { data: { user } } = await ownerClient.auth.getUser();
    const supabase = user ? ownerClient : createPublicClient();
    const { data, error } = await supabase.storage.from(CAREER_ASSETS_BUCKET).download(storagePath);
    if (error || !data) return new NextResponse("Not found", { status: 404 });

    return new NextResponse(data, {
      headers: {
        "Content-Type": data.type || "application/octet-stream",
        "Cache-Control": user ? "private, max-age=60" : "public, max-age=300",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
