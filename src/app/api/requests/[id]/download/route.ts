import { NextRequest, NextResponse } from "next/server";
import { EsemneazaError, getCertificateUrl, getCompletedDownloadUrl, getRequest } from "@/lib/esemneaza";

export const runtime = "nodejs";

// GET /api/requests/[id]/download?type=completed|certificate
// Resolves the eSemneaza temporary (Google Cloud Storage) URL on the server, fetches the file
// and streams it back through our own domain with a download disposition. The signed GCS URL
// is never exposed to the browser, and the link the user sees stays on our app.
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const type = req.nextUrl.searchParams.get("type") === "certificate" ? "certificate" : "completed";

  try {
    let url: string | undefined;
    let filename: string;

    if (type === "certificate") {
      url = (await getCertificateUrl(id)).certificateUrl;
      filename = `Certificat_${id}.pdf`;
    } else {
      url = (await getCompletedDownloadUrl(id)).docUrl;
      // Best-effort nice filename from the request's document name.
      let docName = `Document_${id}.pdf`;
      try {
        const detail = await getRequest(id);
        if (detail.docName) docName = detail.docName.endsWith(".pdf") ? detail.docName : `${detail.docName}.pdf`;
      } catch {
        /* fall back to the generic name */
      }
      filename = docName;
    }

    if (!url) {
      return NextResponse.json({ error: "URL indisponibil" }, { status: 404 });
    }

    const upstream = await fetch(url, { cache: "no-store" });
    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: `Descărcare eșuată (${upstream.status})` },
        { status: 502 },
      );
    }

    return new Response(upstream.body, {
      headers: {
        "Content-Type": upstream.headers.get("content-type") ?? "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    if (err instanceof EsemneazaError) {
      // e.g. 403 if the request is not yet completed
      return NextResponse.json({ error: err.message }, { status: err.status || 502 });
    }
    const message = err instanceof Error ? err.message : "Eroare";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
