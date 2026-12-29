export function ndjsonStream(run: (write: (event: unknown) => void) => Promise<void>) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const write = (event: unknown) => {
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      };
      try {
        await run(write);
      } catch (cause) {
        const message = cause instanceof Error ? cause.message : "The assistant could not complete this request.";
        const status = typeof cause === "object" && cause && "status" in cause ? Number((cause as { status: number }).status) : 500;
        write({ type: "error", message, status });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function writeDemoProgress(write: (event: unknown) => void, steps: string[]) {
  for (const message of steps) {
    write({ type: "progress", message });
    await new Promise((resolve) => setTimeout(resolve, 120));
  }
}
