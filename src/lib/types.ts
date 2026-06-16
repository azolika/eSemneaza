// Domain types for the eSemneaza API.
// See docs/esemneaza-api.md for the source of truth.

export type RecipientType = "EMAIL" | "SMS";

// Field types per the eSemneaza "Create a Sign Request" schema.
export type FieldType =
  | "SIGNATURE"
  | "STAMP"
  | "TEXT"
  | "CHECKBOX"
  | "FILE"
  | "DATE"
  | "TEXTAREA";

// Per-recipient options (Create a Sign Request schema).
export type RecipientOption =
  | "one_click_sign"
  | "disable_notifs"
  | "is_copy_only"
  | "english_language"
  | "otp_verification";

export type SignRequestStatus =
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELED"
  | "DECLINED"
  | "REJECTED";

// A signature field to be placed on the document, as sent to the API.
// Coordinates: see docs open question #3 — assumed PDF points, origin top-left,
// pageNum 0-based. We store percentages in the editor and convert on submit.
export interface FieldInput {
  x: number;
  y: number;
  width: number;
  height: number;
  pageNum: number;
  type: FieldType;
  required?: boolean;
  description?: string;
  customId?: string;
}

export interface RecipientInput {
  type: RecipientType;
  name: string;
  email?: string;
  phone?: string;
  fields: FieldInput[];
  options?: string[];
  // Used with the otp_verification option; international format (e.g. +407...).
  // If omitted, the signer is prompted to enter their phone before receiving the OTP.
  otpMobileNumber?: string;
  signedRedirectUrl?: string;
  declinedRedirectUrl?: string;
}

export interface CreateRequestInput {
  fileName: string;
  recipients: RecipientInput[];
  signInOrder?: boolean;
  senderName?: string;
  emailSubject?: string;
  emailMessage?: string;
  tags?: string[];
  include?: string[];
  // When true, eSemneaza generates fields from text tags ({{s:1}}, ...) embedded in the PDF.
  extractTags?: boolean;
}

// Anchor-detection info returned by POST /api/files.
export interface AnchorInfo {
  found: boolean;
  count: number;
  pages: number[];
  anchor: string;
}

export interface UploadWithAnchorResponse {
  fileName: string | null;
  anchor: AnchorInfo;
}

// Responses

export interface UploadResponse {
  fileName: string;
}

export interface SignRequestSummary {
  id: string;
  createdAt: string;
  docName: string;
  status: SignRequestStatus;
  completedAt: string | null;
}

export interface ResponseField {
  id: string;
  type: string;
  pageNum: number;
  recipientId?: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  description?: string;
  required?: boolean;
  signature?: Record<string, unknown>;
}

export interface ResponseRecipient {
  id: string;
  order?: number;
  type: string;
  email?: string;
  phone?: string | null;
  name: string;
  sigStatus?: string;
  signedAt?: string | null;
  oneClickSign?: boolean;
  signUrl?: string;
  phoneUrl?: string;
  fields: ResponseField[];
}

export interface CreateRequestResponse {
  id: string;
  createdAt: string;
  fileName: string;
  status: string;
  recipients: ResponseRecipient[];
}

export interface SignRequestDetail {
  id: string;
  createdAt: string;
  docName: string;
  status: SignRequestStatus;
  completedAt: string | null;
  senderName?: string;
  signInOrder?: boolean;
  message?: string | null;
  tags?: { tag: { name: string } }[];
  recipients: ResponseRecipient[];
  copyOnlyRecipients?: { email: string }[];
}

export interface DownloadUrlResponse {
  requestId: string;
  docUrl?: string;
  certificateUrl?: string;
}

export interface Template {
  id: string;
  docName: string;
  createdAt: string;
  message?: string;
  signInOrder?: boolean;
  recipients: {
    id: string;
    name: string;
    order: number;
    fields: { id: string; type: string; pageNum: number; x: number; y: number; description?: string }[];
  }[];
}
