import { NextResponse } from "next/server";
import { z } from "zod";
import { getChatContext } from "@/lib/actions/chat";
import { createResponseStream } from "@/lib/ai/generate";

const bodySchema = z.object({
  question: z.string().min(1),
  documentId: z.string().uuid().optional(),
});

function createSseChunk(event: string, data: string) {
  return `event: ${event}\ndata: ${data.replace(/\n/g, "\\n")}\n\n`;
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const { question, documentId } = parsed.data;

  try {
    const { prompt, sources } = await getChatContext(question, documentId);
    const stream = await createResponseStream(prompt);
    const encoder = new TextEncoder();

    const output = new ReadableStream({
      async pull(controller) {
        try {
          for await (const event of stream) {
            if (event.type === "response.output_text.delta") {
              controller.enqueue(
                encoder.encode(createSseChunk("message", event.delta ?? "")),
              );
            }
          }

          controller.enqueue(
            encoder.encode(
              createSseChunk("sources", JSON.stringify(sources ?? [])),
            ),
          );
          controller.enqueue(encoder.encode(createSseChunk("done", "true")));
          controller.close();
        } catch (error) {
          const message = error instanceof Error ? error.message : "Generation failed.";
          controller.enqueue(encoder.encode(createSseChunk("error", JSON.stringify({ message }))));
          controller.close();
        }
      },
    });

    return new Response(output, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to generate answer.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
