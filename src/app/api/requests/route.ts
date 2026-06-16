import { NextRequest } from "next/server";
import { createRequest, listRequests } from "@/lib/esemneaza";
import { handle } from "@/lib/apiResponse";
import type { CreateRequestInput } from "@/lib/types";

// GET /api/requests — list all sign requests.
export async function GET() {
  return handle(() => listRequests());
}

// POST /api/requests — create a new sign request.
export async function POST(req: NextRequest) {
  return handle(async () => {
    const body = (await req.json()) as CreateRequestInput;
    return createRequest(body);
  });
}
