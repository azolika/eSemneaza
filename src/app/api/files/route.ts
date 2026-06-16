import { NextRequest } from "next/server";
import { uploadFile } from "@/lib/esemneaza";
import { handle } from "@/lib/apiResponse";
import { injectSignatureTag } from "@/lib/pdfTags";

// pdfjs/pdf-lib need the Node.js runtime (not the Edge runtime).
export const runtime = "nodejs";

const DEFAULT_ANCHOR = "SEMNĂTURĂ UTILIZATOR";

// POST /api/files — accepts a PDF, stamps an invisible {{s:1}} tag at the signature anchor,
// then uploads the modified document to eSemneaza.
// Query params:
//   ?anchor=...  override the anchor label (default "SEMNĂTURĂ UTILIZATOR")
//   ?dryRun=1    only detect the anchor + return hits, skip the upload (for preview/testing)
export async function POST(req: NextRequest) {
  const anchor = req.nextUrl.searchParams.get("anchor") || DEFAULT_ANCHOR;
  const dryRun = req.nextUrl.searchParams.get("dryRun") === "1";

  return handle(async () => {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      throw new Error("Missing 'file' in form data");
    }

    const input = new Uint8Array(await file.arrayBuffer());
    const { bytes, hits, found } = await injectSignatureTag(input, anchor);

    const anchorInfo = {
      found,
      count: hits.length,
      pages: hits.map((h) => h.page),
      anchor,
    };

    if (dryRun) {
      return { fileName: null, anchor: anchorInfo };
    }

    const blob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
    const uploaded = await uploadFile(blob, file.name);
    return { fileName: uploaded.fileName, anchor: anchorInfo };
  });
}
