# eSemnează API — Reference

> Source: https://esemneaza.stoplight.io/docs/endpoints/2k413ncclo5vd-api-endpoints
> Saved: 2026-06-11

## Basics

- **Base URL:** `https://app.esemneaza.ro/api/v1`
- **Format:** JSON (except file upload, which uses `multipart/form-data`)
- **Authentication:** API key via `Authorization: Bearer <API_KEY>` — **confirmed** on
  2026-06-11 against live `es_live_*` keys (GET /requests, GET /templates, POST /files all 200).
  - The docs repeatedly reference "the apiKey's account email address", so the key is
    bound to a specific user account.

## Typical workflow

1. **Upload document** → `POST /files` → returns a `fileName`.
2. **Create sign request** → `POST /requests` with the `fileName` + recipients + signature
   fields. This notifies the recipients and starts the signing process.
3. **Track status**:
   - polling: `GET /requests`, `GET /requests/{requestId}`
   - **webhook events** (recommended): `RECIPIENT_SIGNED`, `REQUEST_COMPLETED`, etc.
4. **Actions**: remind, cancel, (programmatic) sign, sign on behalf.
5. **Download**: completed document / certificate via temporary URLs.

---

## Endpoints

### 1. Upload document
`POST /files`

- Headers: `Accept: application/json`, `Content-Type: multipart/form-data`
- Body: `file` (form field)

**Response**
```json
{ "fileName": "string" }
```

---

### 2. Create a sign request
`POST /requests`

Creates a new sign request from a previously uploaded document and notifies the recipients.

**Request**
```json
{
  "fileName": "string",
  "recipients": [
    {
      "type": "EMAIL",
      "email": "string",
      "phone": "string",
      "name": "string",
      "metaData": {},
      "fields": [
        {
          "x": 0, "y": 0, "width": 0, "height": 0,
          "pageNum": 0,
          "description": "string",
          "type": "SIGNATURE",
          "required": true,
          "customId": "string",
          "fixed": true,
          "groupId": 0,
          "radioMode": true
        }
      ],
      "options": ["one_click_sign"],
      "otpMobileNumber": "string",
      "signedRedirectUrl": "string",
      "declinedRedirectUrl": "string"
    }
  ],
  "signInOrder": true,
  "include": ["phone_urls"],
  "extractTags": false,
  "senderName": "string",
  "emailSubject": "string",
  "emailMessage": "string",
  "hideInfoPanel": true,
  "tags": ["string"],
  "templateId": "string"
}
```

**Response**
```json
{
  "id": "string",
  "createdAt": "string",
  "fileName": "string",
  "status": "string",
  "recipients": [
    {
      "id": "string",
      "type": "string",
      "email": "string",
      "phone": "string",
      "name": "string",
      "disableNotifs": true,
      "oneClickSign": true,
      "fields": [
        {
          "id": "string", "type": "string", "pageNum": 0,
          "recipientId": "string",
          "x": 0, "y": 0, "width": 0, "height": 0,
          "description": "string", "required": true
        }
      ],
      "metaData": {},
      "signedRedirectUrl": "string",
      "phoneUrl": "string",
      "signUrl": "string"
    }
  ]
}
```

> Note: the returned `recipients[].signUrl` token can also be used for the "sign-on-behalf"
> call (see below).

---

### 3. List sign requests
`GET /requests`

**Response**
```json
[
  {
    "id": "string",
    "createdAt": "string",
    "docName": "string",
    "status": "IN_PROGRESS",
    "completedAt": "string"
  }
]
```

---

### 4. Retrieve a sign request
`GET /requests/{requestId}`

**Response** (excerpt)
```json
{
  "id": "string",
  "createdAt": "string",
  "docName": "string",
  "status": "string",
  "completedAt": null,
  "senderName": "string",
  "signInOrder": true,
  "bulkRequestId": null,
  "source": "string",
  "message": null,
  "tags": [ { "tag": { "name": "string" } } ],
  "recipients": [
    {
      "id": "string", "order": 0, "sigStatus": "string", "signedAt": null,
      "name": "string", "metaData": null, "disableNotifs": true, "oneClickSign": true,
      "smsStatus": null, "signedRedirectUrl": null,
      "type": "string", "email": "string", "phone": null,
      "fields": [
        {
          "id": "string", "type": "string", "pageNum": 0,
          "customId": "string", "description": "string",
          "fixed": true, "required": true, "signature": {}
        }
      ]
    }
  ],
  "copyOnlyRecipients": [ { "email": "string" } ]
}
```

---

### 5. Cancel a sign request
`POST /requests/{requestId}/cancel`

Cancels an `IN_PROGRESS` request. Only the sender who created it can cancel.
After cancellation, no one can sign it.

**Response**
```json
{ "success": true, "message": "Request canceled" }
```

---

### 6. Sign a request (programmatically)
`POST /requests/{requestId}/sign`

Lets you programmatically sign a document where you are one of the recipients.
A success response only means the request was queued — a webhook confirms the actual signing.

**Prerequisites**
- The apiKey's account email must match one of the recipients.
- The apiKey's account must have a default signature configured.
- The request must include signature fields assigned to the apiKey's account email.

---

### 7. Sign on behalf of a recipient
`POST /recipients/sign-on-behalf`

The sender applies a text-based signature to all of the recipient's signature fields.
Use only in well-justified cases (e.g. bulk signing with documented consent).

**Request**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "signatureText": "John Doe"
}
```
> The `token` comes from the Create Request response (recipient sign URL token).

**Response**
```json
{
  "success": true,
  "message": "Sign-on-behalf request accepted and queued for processing...",
  "signaturesCount": 2,
  "requestId": "d6c34155-f20e-4b30-813a-45a6c5e41c2e",
  "recipientId": "8a9b2c3d-4e5f-6789-0abc-def123456789",
  "emailOrPhone": "recipient@example.com"
}
```

---

### 8. Remind a recipient
`POST /recipients/{recipientId}/remind`

Sends a reminder (email or SMS depending on recipient type) to someone who hasn't signed yet.

**Response**
```json
{ "success": true, "message": "Reminder sent" }
```

---

### 9. Get document URL (in-progress)
`GET /requests/{requestId}/temp_download_url`

**Response**
```json
{ "requestId": "string", "docUrl": "string" }
```

---

### 10. Get completed document URL
`GET /requests/{requestId}/completed_download_url`

URL of the completed PDF. Valid for 2 hours from generation.
Returns `403` if the request is not yet completed.

**Response**
```json
{ "requestId": "string", "docUrl": "string" }
```

---

### 11. Get certificate download URL
`GET /requests/{requestId}/download_certificate_url`

Certificate download URL for a completed request. Valid for 15 minutes.
Returns `403` if the request is not yet completed.

**Response**
```json
{ "requestId": "string", "certificateUrl": "string" }
```

---

### 12. List templates
`GET /templates`

**Response**
```json
[
  {
    "createdAt": "string",
    "docName": "string",
    "id": "string",
    "message": "string",
    "recipients": [
      {
        "fields": [
          { "description": "string", "id": "string", "type": "string", "pageNum": 0, "x": 0, "y": 0 }
        ],
        "id": "string", "name": "string", "order": 0
      }
    ],
    "signInOrder": true
  }
]
```

---

## Enums / key values (collected from the examples)

| Field | Observed values |
|-------|-----------------|
| `recipient.type` | `EMAIL`, `PHONE` |
| `field.type` | `SIGNATURE`, `STAMP`, `TEXT`, `CHECKBOX`, `FILE`, `DATE`, `TEXTAREA` |
| `recipient.options` | `one_click_sign`, `disable_notifs`, `is_copy_only`, `english_language`, `otp_verification` |
| `request.status` | `IN_PROGRESS`, `COMPLETED` (per `completedAt`), likely `CANCELED` |
| `recipient.options` | `one_click_sign` |
| `request.include` | `phone_urls` |
| Webhook events | `RECIPIENT_SIGNED`, `REQUEST_COMPLETED` |

## Open questions (to clarify with the API provider)

1. ~~Authentication header~~ — resolved: `Authorization: Bearer <key>`.
2. **Webhooks**: how to register, payload schema, signature verification (signing secret).
3. **Coordinate system UNDOCUMENTED**: the Field `x/y/width/height/pageNum` properties have
   no descriptions in the docs (just "number, required") — units (points/px/%/mm), origin
   (top-left vs bottom-left), and pageNum base (0 vs 1) are all unspecified. Manual coordinate
   placement is therefore unreliable. Preferred approach for this project: **text-anchor via
   `extractTags`**, since contracts contain a fixed "SEMNĂTURĂ UTILIZATOR" label at the end.
4. **`extractTags` / `tags`**: exact tag syntax to embed in the PDF (how a tag binds to a
   recipient and field type) — needed to finalize the anchor-based flow.
5. **Rate limits / error codes**.
6. **Sandbox / test environment** availability (vs production `app.esemneaza.ro`).
