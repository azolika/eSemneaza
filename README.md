# eSemnează POC — CTS digital signing demo

A proof-of-concept Next.js app that replaces the CTS Admin signing flow using the external
[eSemnează](https://app.esemneaza.ro) e-signature API. Built to demo the end-to-end flow to
management: upload a document → place signature fields → send to signers → track status →
download the signed document and certificate.

> Conventions: documentation, Markdown, and code comments are in **English**; the UI is in
> **Romanian**.

## Architecture

The eSemnează API key is account-bound and secret, so it must never reach the browser. This
app is a **Next.js full-stack** project where a thin BFF (Backend-for-Frontend) layer holds the
key and proxies all calls:

```
Browser (React UI)  ──►  /api/* (Next.js route handlers, BFF)  ──►  eSemnează API
                              └ holds ESEMNEAZA_API_KEY (server-only)
```

- `src/lib/esemneaza.ts` — server-side API client (auth header configured in one place).
- `src/lib/types.ts` — domain types.
- `src/app/api/*` — BFF proxy routes + `/api/webhook` to receive signing events.
- `src/app/page.tsx` — dashboard (list of sign requests).
- `src/app/new/page.tsx` — wizard: document → recipients → visual field placement → send.
- `src/app/requests/[id]/page.tsx` — request detail: status, reminders, cancel, downloads.
- `src/components/PdfFieldEditor.tsx` — visual PDF editor (react-pdf + react-rnd drag/resize).

See [docs/esemneaza-api.md](docs/esemneaza-api.md) for the API reference.

## Setup

1. Copy the env template and fill in your key:
   ```
   cp .env.local.example .env.local
   ```
   Set `ESEMNEAZA_API_KEY`. If calls return 401, switch `ESEMNEAZA_AUTH_SCHEME` between
   `bearer` and `x-api-key` (the exact scheme isn't documented yet).

2. Run the dev server:
   ```
   npm run dev
   ```
   Open http://localhost:3000.

## Webhooks

`/api/webhook` receives `RECIPIENT_SIGNED` / `REQUEST_COMPLETED` events and stores them
in memory (POC only — resets on restart). To receive events locally, expose the port with a
tunnel (e.g. `ngrok http 3000`) and register the public `/api/webhook` URL in eSemnează.
The detail page also polls every 8s, so the demo works without webhooks.

## Open questions (see docs)

- Exact auth header (bearer vs x-api-key).
- Webhook registration + signature verification.
- Field coordinate system (units, origin, page numbering) — current code sends fractions
  converted to PDF points with a top-left origin and 0-based page numbers; verify against a
  real signed document and adjust in `src/app/new/page.tsx` if placement is off.
