import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getArchive } from "@/lib/archiveStore";

export const runtime = "nodejs";

// GET /api/archive/[id]?type=document|certificate — serve a locally archived file from our storage.
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const type = req.nextUrl.searchParams.get("type") === "certificate" ? "certificate" : "document";

  const rec = getArchive(id);
  const rel = type === "certificate" ? rec?.certificatePath : rec?.documentPath;
  if (!rec || !rel) {
    return NextResponse.json({ error: "Fișier nearhivat" }, { status: 404 });
  }

  const abs = path.join(process.cwd(), rel);
  if (!fs.existsSync(abs)) {
    return NextResponse.json({ error: "Fișier negăsit pe disc" }, { status: 404 });
  }

  const data = fs.readFileSync(abs);
  const filename =
    type === "certificate" ? `Certificat_${id}.pdf` : rec.docName || `Document_${id}.pdf`;

  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
