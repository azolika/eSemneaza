// Server-side eSemneaza API client.
// IMPORTANT: this module must only be imported from server code (API routes / server
// components). It reads the secret API key from the environment and must never reach the browser.

import type {
  CreateRequestInput,
  CreateRequestResponse,
  DownloadUrlResponse,
  SignRequestDetail,
  SignRequestSummary,
  Template,
  UploadResponse,
} from "./types";

const API_BASE =
  process.env.ESEMNEAZA_API_BASE ?? "https://app.esemneaza.ro/api/v1";
const API_KEY = process.env.ESEMNEAZA_API_KEY ?? "";
const AUTH_SCHEME = (process.env.ESEMNEAZA_AUTH_SCHEME ?? "bearer").toLowerCase();

export class EsemneazaError extends Error {
  status: number;
  body: unknown;
  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.name = "EsemneazaError";
    this.status = status;
    this.body = body;
  }
}

// Builds the auth header. The exact scheme is not documented (see docs open question #1),
// so it is configurable via ESEMNEAZA_AUTH_SCHEME.
function authHeaders(): Record<string, string> {
  if (!API_KEY) {
    throw new EsemneazaError("ESEMNEAZA_API_KEY is not configured", 500, null);
  }
  return AUTH_SCHEME === "x-api-key"
    ? { "x-api-key": API_KEY }
    : { Authorization: `Bearer ${API_KEY}` };
}

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function request<T>(
  path: string,
  init: RequestInit & { json?: unknown } = {},
): Promise<T> {
  const { json, headers, ...rest } = init;
  const finalHeaders: Record<string, string> = {
    Accept: "application/json",
    ...authHeaders(),
    ...(headers as Record<string, string> | undefined),
  };
  if (json !== undefined) {
    finalHeaders["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: finalHeaders,
    body: json !== undefined ? JSON.stringify(json) : rest.body,
    cache: "no-store",
  });

  const body = await parseBody(res);
  if (!res.ok) {
    const msg =
      (body && typeof body === "object" && "message" in body
        ? String((body as { message: unknown }).message)
        : `eSemneaza request failed (${res.status})`) || "Request failed";
    throw new EsemneazaError(msg, res.status, body);
  }
  return body as T;
}

// --- Files ---

// Uploads a document. Accepts the raw file via a FormData payload.
export async function uploadFile(file: Blob, filename: string): Promise<UploadResponse> {
  const form = new FormData();
  form.append("file", file, filename);
  // Note: do not set Content-Type manually for multipart; fetch sets the boundary.
  return request<UploadResponse>("/files", { method: "POST", body: form });
}

// --- Requests ---

export function createRequest(input: CreateRequestInput): Promise<CreateRequestResponse> {
  return request<CreateRequestResponse>("/requests", { method: "POST", json: input });
}

export function listRequests(): Promise<SignRequestSummary[]> {
  return request<SignRequestSummary[]>("/requests", { method: "GET" });
}

export function getRequest(requestId: string): Promise<SignRequestDetail> {
  return request<SignRequestDetail>(`/requests/${requestId}`, { method: "GET" });
}

export function cancelRequest(requestId: string): Promise<{ success: boolean; message: string }> {
  return request(`/requests/${requestId}/cancel`, { method: "POST", json: {} });
}

// Programmatically sign the request for the apiKey's own account (used to auto-apply the
// provider/CargoTrack signature). Prerequisites: the apiKey account email matches a recipient,
// that account has a default signature configured, and the request has a field for that email.
export function signRequest(requestId: string): Promise<Record<string, unknown>> {
  return request(`/requests/${requestId}/sign`, { method: "POST", json: {} });
}

export function getCompletedDownloadUrl(requestId: string): Promise<DownloadUrlResponse> {
  return request<DownloadUrlResponse>(`/requests/${requestId}/completed_download_url`, {
    method: "GET",
  });
}

export function getTempDownloadUrl(requestId: string): Promise<DownloadUrlResponse> {
  return request<DownloadUrlResponse>(`/requests/${requestId}/temp_download_url`, {
    method: "GET",
  });
}

export function getCertificateUrl(requestId: string): Promise<DownloadUrlResponse> {
  return request<DownloadUrlResponse>(`/requests/${requestId}/download_certificate_url`, {
    method: "GET",
  });
}

// --- Recipients ---

export function remindRecipient(
  recipientId: string,
): Promise<{ success: boolean; message: string }> {
  return request(`/recipients/${recipientId}/remind`, { method: "POST", json: {} });
}

export function signOnBehalf(
  token: string,
  signatureText: string,
): Promise<Record<string, unknown>> {
  return request("/recipients/sign-on-behalf", {
    method: "POST",
    json: { token, signatureText },
  });
}

// --- Templates ---

export function listTemplates(): Promise<Template[]> {
  return request<Template[]>("/templates", { method: "GET" });
}
