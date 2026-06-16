import { listTemplates } from "@/lib/esemneaza";
import { handle } from "@/lib/apiResponse";

// GET /api/templates — list available signing templates.
export async function GET() {
  return handle(() => listTemplates());
}
