// In-memory store of received webhook events. POC-only: not persisted, resets on restart.
// Backed by globalThis so the array is shared across separate route handlers in Next.js dev.

export interface WebhookEvent {
  receivedAt: string;
  event: string;
  requestId?: string;
  recipientId?: string;
  payload: unknown;
}

const g = globalThis as unknown as { __ctsWebhookEvents?: WebhookEvent[] };
const events: WebhookEvent[] = (g.__ctsWebhookEvents ??= []);
const MAX_EVENTS = 200;

export function addEvent(e: WebhookEvent): void {
  events.unshift(e);
  if (events.length > MAX_EVENTS) events.length = MAX_EVENTS;
}

export function getEvents(requestId?: string): WebhookEvent[] {
  return requestId ? events.filter((e) => e.requestId === requestId) : events;
}
