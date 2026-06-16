// Server-side: download the completed signed PDF + certificate from eSemneaza and save them to
// our own storage (here: a local archive/ folder), linked to the request. Idempotent.
import fs from "fs";
import path from "path";
import {
  getCertificateUrl,
  getCompletedDownloadUrl,
  getRequest,
} from "./esemneaza";
import { getArchive, setArchive, type ArchiveRecord } from "./archiveStore";

async function fetchToFile(url: string | undefined, dest: string): Promise<boolean> {
  if (!url) return false;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return false;
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  return true;
}

// Archives a completed request. Returns the record, or null if not completed / nothing fetched.
// Safe to call repeatedly (e.g. from both the webhook and the polling fallback).
export async function archiveRequest(requestId: string): Promise<ArchiveRecord | null> {
  const existing = getArchive(requestId);
  if (existing) return existing;

  // Only completed requests have downloadable documents/certificates.
  let docName = `Document_${requestId}.pdf`;
  try {
    const detail = await getRequest(requestId);
    if (detail.status !== "COMPLETED") return null;
    if (detail.docName) {
      docName = detail.docName.endsWith(".pdf") ? detail.docName : `${detail.docName}.pdf`;
    }
  } catch {
    return null;
  }

  const dir = path.join(process.cwd(), "archive", requestId);
  fs.mkdirSync(dir, { recursive: true });

  let documentPath: string | null = null;
  let certificatePath: string | null = null;

  try {
    const { docUrl } = await getCompletedDownloadUrl(requestId);
    const docDest = path.join(dir, "document.pdf");
    if (await fetchToFile(docUrl, docDest)) {
      documentPath = `archive/${requestId}/document.pdf`;
    }
  } catch {
    /* document not available */
  }

  try {
    const { certificateUrl } = await getCertificateUrl(requestId);
    const certDest = path.join(dir, "certificate.pdf");
    if (await fetchToFile(certificateUrl, certDest)) {
      certificatePath = `archive/${requestId}/certificate.pdf`;
    }
  } catch {
    /* certificate not available */
  }

  if (!documentPath && !certificatePath) return null;

  const rec: ArchiveRecord = {
    requestId,
    docName,
    documentPath,
    certificatePath,
    archivedAt: new Date().toISOString(),
  };
  setArchive(rec);
  // eslint-disable-next-line no-console
  console.log(`[archive] stored ${requestId} -> ${docName}`);
  return rec;
}
