# Risk register — eSemnează integration

Reminders/risks to resolve before this POC becomes a production integration. Keep this list
updated as decisions are made.

## 1. Data residency / cross-border transfer (EU / GDPR) — LOW (resolved; legal to accept DPA)

**Resolved (2026-06-12, from provider's legal pages):**
- **Storage is EU-only**, no transfers outside the EU ("Datele sunt stocate și prelucrate exclusiv
  în UE. Nu se efectuează transferuri în afara UE."). The `storage.googleapis.com` links are an
  **EU Google Cloud** bucket. → No SCC needed.
- **DPA exists** (we = Operator/Controller, eSemnează = Persoană împuternicită/Processor).
- **Sub-processors all in EU**: Google Cloud (EU), Brevo/Sendinblue (EU email), CloudConvert (EU),
  Sentry (EU), CookieYes (EU), 4Pay (RO SMS) — all GDPR-compliant.
- **Retention/deletion** defined: kept during contract, client can delete, deleted/returned at
  contract end per DPA.
- **Security**: ISO/IEC 27001-aligned ISMS, TLS, encryption at rest, access control; incident
  notification; documentary audit right (once/year).
- Remaining action (legal, not technical): formally **review & accept the DPA** before processing
  real client data at scale; note AUP forbids unauthorized automation/scanning (our documented API
  use is fine).

### (historical) original concern — HIGH

**Concern:** eSemnează stores the uploaded documents and signed PDFs on Google Cloud Storage
(download links resolve to `storage.googleapis.com`). Our contracts contain **personal data**
(client representatives' names, CNP, addresses, phone, email; fidejusor ID data). If the
storage region or any sub-processor is **outside the EU/EEA**, transferring CargoTrack
contracts there may breach GDPR (Chapter V — international transfers) and internal policy.

**What we don't know yet (to confirm with the provider):**
- In which **region/country** are documents physically stored (EU bucket vs US/global)?
- Full list of **sub-processors** (Google Cloud, SMS/email providers, etc.) and their locations.
- Is there a signed **DPA (Data Processing Agreement)** with eSemnează? Standard Contractual
  Clauses (SCC) for any non-EU transfer?
- **Retention**: how long are documents kept on their storage, and can we force deletion?
- Are the GCS links **signed + time-limited** (they appear to be: 2h for documents, 15 min for
  certificates) — confirm they are not publicly listable.

**Mitigations / options:**
- Require an **EU storage region** and a DPA before going live.
- Minimize what we send: only the contract that must be signed; avoid extra attachments.
- **Implemented (POC):** on completion the app auto-archives the signed PDF + certificate into
  a local `archive/<requestId>/` folder (via webhook, with a polling fallback). In production
  this must target **EU object storage / the CTS DB**, and ideally delete from the provider
  afterwards if they support it.
- Legal/DPO sign-off before processing real client contracts at scale.

## 2. Document download path

**Status:** Mitigated in the app. Downloads are proxied through our backend
(`/api/requests/[id]/download`) so the signed GCS URL is never exposed to the browser and the
user stays on our domain. Note this means **our server fetches the file from GCS** — same
cross-border concern as #1 applies to that fetch.

## 3. Authentication & secrets

- `ESEMNEAZA_API_KEY` is account-bound and lives only in `.env.local` (server-side). It must
  never reach the browser. For production use a secrets manager, not a committed file.
- The key in the current `.env.local` is a **live** key (`es_live_*`) — rotate it if it leaks.

## 3b. Signature trust level / eIDAS — LOW (technically resolved; legal sign-off pending)

**LTV finding (2026-06-12):** Inspected all archived signed PDFs — they are **PAdES basic (B-B)**:
no `/DSS`, no document timestamp (`DocTimeStamp`/`ETSI.RFC3161`), no embedded CRL/OCSP. So they
are **NOT LTV-enabled**. Valid today (revocation checked live at signing time), but long-term /
offline verification is weaker, especially after cert expiry (2029). Action: ask the provider for
**PAdES-LTA (qualified timestamp + LTV)**, or add a timestamp/LTV on our side at archive time.
Confirm via Adobe's Signatures panel ("Signature is LTV enabled" label).

**Update (2026-06-12):** Adobe now shows the signature as **VALID**, with **Source of Trust = Adobe
Approved Trust List (AATL)**, signer identity valid, and "document not modified since signed".
So the eSemnează/Innovoris Labs sealing certificate IS on Adobe's AATL → trusted automatically,
no manual config needed. The earlier "validity unknown" was a stale/unloaded AATL on that
machine. Technical trust of the document seal is therefore confirmed. The remaining item is only
the **legal eIDAS level** of the signer's signature (SES per the provider's site) — a
legal/process decision, not a technical one.


**Resolved (per provider's site):** eSemnează signatures are legally valid under Romanian
**Law 214/2024** and **eIDAS (EU 910/2014)**. The level is a **simple electronic signature
(SES)** — *not* AdES/QES — but with "advanced technology and high evidentiary value" via:
- **PAdES** document sealing (this is the platform certificate Adobe shows as
  "Innovoris Labs <office@innovoris.com>"),
- an **electronic audit trail** (jurnal de audit),
- optional **two-factor signer authentication: email + SMS OTP**.

**Implications:**
- Adobe trust: now confirmed **VALID via AATL** (see Update above). The seal cert is on Adobe's
  Approved Trust List, so it verifies automatically. Evidentiary weight additionally comes from
  the audit trail + OTP.
- Under eIDAS Art. 25 a SES is admissible and cannot be denied legal effect for being
  electronic, but it does **not** carry the automatic handwritten-equivalence of a QES. In a
  dispute, the audit log is the evidence.
- For B2B service contracts this level is commonly accepted; **legal/management must confirm**
  it is sufficient for CargoTrack's specific contracts.

**Done (in app):** SMS OTP (`otp_verification` + `otpMobileNumber`) is wired into the contract
send flow — toggle in the "Semnare" modal, phone prefilled from the client record (POC: a dummy
test number). Raises evidentiary value by proving who signed.

**Optional:** enable EU Trusted List in Adobe to remove the "unknown" badge locally (does not
affect third parties).

## 4. Webhooks not yet secured

- `/api/webhook` accepts events; signature verification is best-effort (no documented scheme
  yet). Before production, confirm eSemnează's webhook signing and verify it.

## 5. Sending real emails

- Creating a sign request sends a **real email/SMS** to the recipient. In the POC everything is
  routed to the tester's address. Guard against accidental sends to real clients before launch.

## 6. Coordinate placement vs. text anchor

- We rely on the `{{s:1}}` text tag injected at the "SEMNĂTURĂ UTILIZATOR" anchor. If a real
  contract is a **scanned image** (no extractable text), detection fails and no field is placed.
  Production should validate that incoming PDFs contain real text, or fall back to a template
  that already embeds the tag.
