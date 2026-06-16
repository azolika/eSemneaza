// In-memory index of archived (locally saved) signed documents + certificates, keyed by
// requestId. POC-only: the index resets on restart, though the files on disk persist.
// In production this metadata would live in the CTS database and files in EU object storage.
//
// Backed by globalThis so the Map is shared across route handlers (in Next.js dev, separate
// route files can otherwise each get their own module instance and thus their own Map).

export interface ArchiveRecord {
  requestId: string;
  docName: string;
  documentPath: string | null; // relative path under the project, e.g. archive/<id>/document.pdf
  certificatePath: string | null;
  archivedAt: string;
}

const g = globalThis as unknown as { __ctsArchives?: Map<string, ArchiveRecord> };
const archives: Map<string, ArchiveRecord> = (g.__ctsArchives ??= new Map());

export function setArchive(rec: ArchiveRecord): void {
  archives.set(rec.requestId, rec);
}

export function getArchive(requestId: string): ArchiveRecord | undefined {
  return archives.get(requestId);
}
