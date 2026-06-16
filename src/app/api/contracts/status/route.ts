import { handle } from "@/lib/apiResponse";
import { allLinks } from "@/lib/contractSignStore";
import { listRequests } from "@/lib/esemneaza";
import { getArchive } from "@/lib/archiveStore";

export const runtime = "nodejs";

// GET /api/contracts/status — for each contract that has been sent, return its sign-request
// id and current status (enriched from the live request list), keyed by contractId.
export async function GET() {
  return handle(async () => {
    const links = allLinks();
    let statusById = new Map<string, string>();
    try {
      const requests = await listRequests();
      statusById = new Map(requests.map((r) => [r.id, r.status]));
    } catch {
      // if the live list fails, fall back to "sent" with no live status
    }
    const result: Record<
      string,
      { requestId: string; status: string; signerEmail: string; sentAt: string; archived: boolean }
    > = {};
    for (const l of links) {
      result[l.contractId] = {
        requestId: l.requestId,
        status: statusById.get(l.requestId) ?? "IN_PROGRESS",
        signerEmail: l.signerEmail,
        sentAt: l.sentAt,
        archived: !!getArchive(l.requestId),
      };
    }
    return result;
  });
}
