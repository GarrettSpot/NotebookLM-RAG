import { NextResponse } from "next/server";
import { z } from "zod";
import { uploadDocument } from "@/lib/actions/documents";

const allowedTypes = ["application/pdf", "text/plain"];
const maxFileSize = 25 * 1024 * 1024;

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
  }

  const parsed = z.object({
    filename: z.string().min(1),
    type: z.string(),
    size: z.number().max(maxFileSize),
  }).safeParse({ filename: file.name, type: file.type, size: file.size });

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  const isText = file.type === "text/plain" || file.name.toLowerCase().endsWith(".txt");

  if (!isPdf && !isText) {
    return NextResponse.json({ error: "Only PDF and TXT uploads are supported." }, { status: 400 });
  }

  try {
    const document = await uploadDocument(file);
    return NextResponse.json(document);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
