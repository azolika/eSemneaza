import { getRequest } from "@/lib/esemneaza";
import { handle } from "@/lib/apiResponse";

// GET /api/requests/[id] — retrieve a single sign request.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return handle(() => getRequest(id));
}
