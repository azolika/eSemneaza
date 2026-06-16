import { getCompletedDownloadUrl } from "@/lib/esemneaza";
import { handle } from "@/lib/apiResponse";

// GET /api/requests/[id]/completed-url — temporary URL of the completed PDF (valid 2h).
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return handle(() => getCompletedDownloadUrl(id));
}
