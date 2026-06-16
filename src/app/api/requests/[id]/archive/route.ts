import { handle } from "@/lib/apiResponse";
import { archiveRequest } from "@/lib/archive";
import { getArchive } from "@/lib/archiveStore";

export const runtime = "nodejs";

// GET /api/requests/[id]/archive — current archive status for this request.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return handle(async () => {
    const rec = getArchive(id);
    return {
      archived: !!rec,
      hasDocument: !!rec?.documentPath,
      hasCertificate: !!rec?.certificatePath,
      archivedAt: rec?.archivedAt ?? null,
      docName: rec?.docName ?? null,
    };
  });
}

// POST /api/requests/[id]/archive — archive on demand (idempotent). Used as a fallback when no
// public webhook is configured: the detail page calls this once a request is COMPLETED.
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return handle(async () => {
    const rec = await archiveRequest(id);
    return {
      archived: !!rec,
      hasDocument: !!rec?.documentPath,
      hasCertificate: !!rec?.certificatePath,
      archivedAt: rec?.archivedAt ?? null,
      docName: rec?.docName ?? null,
    };
  });
}
