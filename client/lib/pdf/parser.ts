import { PDFParse } from "pdf-parse";

export async function extractTextFromPdf(data: ArrayBuffer): Promise<string> {
  const buffer = Buffer.from(data);
  const parser = new PDFParse({ data: buffer });
  const result = await parser.getText();
  return typeof result.text === "string" ? result.text : "";
}
