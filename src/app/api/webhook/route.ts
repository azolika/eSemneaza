import { NextRequest, NextResponse } from "next/server";
import { addEvent, getEvents } from "@/lib/webhookStore";
import { archiveRequest } from "@/lib/archive";

export const runtime = "nodejs";

// POST /api/webhook — endpoint eSemneaza calls on events (RECIPIENT_SIGNED, REQUEST_COMPLETED, ...).
// Webhook signature verification is not documented yet (docs open question #2); if a shared
// secret is configured we do a best-effort header check, otherwise we accept and log.
export async function POST(req: NextRequest) {
  // Verify the shared secret. In the eSemneaza dashboard you set a custom header name + value;
  // configure the same here (ESEMNEAZA_WEBHOOK_HEADER defaults to x-webhook-secret).
  const secret = process.env.ESEMNEAZA_WEBHOOK_SECRET;
  if (secret) {
    const headerName = (process.env.ESEMNEAZA_WEBHOOK_HEADER || "x-webhook-secret").toLowerCase();
    const provided = req.headers.get(headerName);
    if (provided !== secret) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
    }
  }

  let payload: unknown = null;
  try {
    payload = await req.json();
  } catch {
    payload = await req.text();
  }

  const p = (payload ?? {}) as Record<string, unknown>;
  const event = String(p.event ?? p.type ?? "UNKNOWN");
  const requestId = (p.requestId ?? p.request_id ?? p.id) as string | undefined;

  addEvent({
    receivedAt: new Date().toISOString(),
    event,
    requestId,
    recipientId: (p.recipientId ?? p.recipient_id) as string | undefined,
    payload,
  });

  // eslint-disable-next-line no-console
  console.log("[webhook] received event:", JSON.stringify(payload));

  // On completion, auto-archive the signed PDF + certificate into our own storage.
  if (requestId && /COMPLETED/i.test(event)) {
    try {
      await archiveRequest(requestId);
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error("[webhook] archive failed:", e);
    }
  }

  return NextResponse.json({ ok: true });
}

// GET /api/webhook — recent events (optionally filtered by ?requestId=...), for the demo UI.
export async function GET(req: NextRequest) {
  const requestId = req.nextUrl.searchParams.get("requestId") ?? undefined;
  return NextResponse.json(getEvents(requestId));
}
