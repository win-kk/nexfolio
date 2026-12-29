import { AI_MODEL } from "@/lib/ai/model";
import { getAiSession } from "@/lib/ai/session";
import { hasGatewayAuth } from "@/lib/ai/generate";

export async function GET() {
  const session = await getAiSession();
  return Response.json({
    mode: session.mode === "live" ? "live" : "demo",
    signedIn: session.mode === "live",
    gatewayConfigured: hasGatewayAuth(),
    model: session.mode === "live" ? AI_MODEL : null,
  });
}
