import { NextRequest } from "next/server";
import { handle } from "@/lib/apiResponse";
import { addContract, listAll, listByClient, type NewContractInput } from "@/lib/contracts";

export const runtime = "nodejs";

// GET /api/contracts[?clientId=...] — list a client's contracts, or all contracts.
export async function GET(req: NextRequest) {
  const clientId = req.nextUrl.searchParams.get("clientId");
  return handle(async () => (clientId ? listByClient(clientId) : listAll()));
}

// POST /api/contracts — create a new contract for a client (from the "Adauga contract" modal).
export async function POST(req: NextRequest) {
  return handle(async () => {
    const body = (await req.json()) as NewContractInput;
    if (!body.clientId) throw new Error("clientId obligatoriu");
    return addContract(body);
  });
}
