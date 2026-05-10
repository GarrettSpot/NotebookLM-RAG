import { NextResponse } from "next/server";
import { z } from "zod";
import { deleteDocument, listDocuments } from "@/lib/actions/documents";

export async function GET() {
  try {
    const documents = await listDocuments();
    return NextResponse.json(documents);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load documents.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const body = await request.json();
  const parsed = z.object({ documentId: z.string().uuid() }).safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  try {
    await deleteDocument(parsed.data.documentId);
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete document.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
