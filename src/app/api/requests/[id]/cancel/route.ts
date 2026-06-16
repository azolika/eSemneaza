import { cancelRequest } from "@/lib/esemneaza";
import { handle } from "@/lib/apiResponse";

// POST /api/requests/[id]/cancel — cancel an in-progress sign request.
export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return handle(() => cancelRequest(id));
}
