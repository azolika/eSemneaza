"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client";
import type {
  CreateRequestInput,
  CreateRequestResponse,
  RecipientInput,
  UploadWithAnchorResponse,
} from "@/lib/types";

interface Recipient {
  id: string;
  name: string;
  email: string;
}

let recipientCounter = 0;
function newRecipient(): Recipient {
  return { id: `r${recipientCounter++}`, name: "", email: "" };
}

export default function NewDocumentPage() {
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<UploadWithAnchorResponse["anchor"] | null>(null);
  const [uploading, setUploading] = useState(false);

  const [emailSubject, setEmailSubject] = useState("Document spre semnare");
  const [emailMessage, setEmailMessage] = useState("");
  const [signInOrder, setSignInOrder] = useState(false);

  const [recipients, setRecipients] = useState<Recipient[]>([newRecipient()]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CreateRequestResponse | null>(null);

  async function onPickFile(f: File | null) {
    setFile(f);
    setFileName(null);
    setAnchor(null);
    setError(null);
    if (!f) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", f, f.name);
      const res = await api<UploadWithAnchorResponse>("/api/files", { method: "POST", body: form });
      setFileName(res.fileName);
      setAnchor(res.anchor);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Eroare la încărcare");
    } finally {
      setUploading(false);
    }
  }

  function updateRecipient(id: string, patch: Partial<Recipient>) {
    setRecipients((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  const validRecipients = recipients.filter((r) => r.name.trim() && r.email.trim());

  async function submit() {
    if (!fileName) return;
    setSubmitting(true);
    setError(null);
    try {
      const payloadRecipients: RecipientInput[] = validRecipients.map((r) => ({
        type: "EMAIL",
        name: r.name.trim(),
        email: r.email.trim(),
        fields: [],
      }));
      const input: CreateRequestInput = {
        fileName,
        recipients: payloadRecipients,
        signInOrder,
        extractTags: true,
        emailSubject: emailSubject.trim() || undefined,
        emailMessage: emailMessage.trim() || undefined,
      };
      setResult(await api<CreateRequestResponse>("/api/requests", { method: "POST", body: JSON.stringify(input) }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Eroare la trimitere");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="content-header">
        <div className="container-fluid">
          <div className="row mb-2">
            <div className="col-sm-6">
              <h1 className="m-0">Document nou</h1>
            </div>
            <div className="col-sm-6">
              <ol className="breadcrumb float-sm-right">
                <li className="breadcrumb-item">
                  <Link href="/">Acasă</Link>
                </li>
                <li className="breadcrumb-item active">Document nou</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      <section className="content">
        <div className="container-fluid">
          {error && <div className="alert alert-danger">{error}</div>}

          {result ? (
            <div className="card">
              <div className="card-body">
                <div className="alert alert-success">
                  <p className="mb-1 font-weight-bold">Cererea a fost creată și trimisă.</p>
                  <p className="mb-0">ID cerere: <code>{result.id}</code></p>
                </div>
                <h5>Linkuri de semnare</h5>
                <ul className="list-group mb-3">
                  {result.recipients.map((r) => (
                    <li key={r.id} className="list-group-item">
                      <div className="font-weight-bold">{r.name} — {r.email}</div>
                      {r.signUrl ? (
                        <a href={r.signUrl} target="_blank" rel="noreferrer" className="text-break">
                          {r.signUrl}
                        </a>
                      ) : (
                        <span className="text-muted">(linkul a fost trimis pe email)</span>
                      )}
                    </li>
                  ))}
                </ul>
                <Link href={`/requests/${result.id}`} className="btn btn-primary">
                  Vezi detaliile cererii
                </Link>{" "}
                <Link href="/semnari" className="btn btn-default">
                  Toate semnările
                </Link>
              </div>
            </div>
          ) : (
            <div className="row">
              <div className="col-md-6">
                <div className="card">
                  <div className="card-header">
                    <h3 className="card-title mb-0">1. Document</h3>
                  </div>
                  <div className="card-body">
                    <div className="form-group">
                      <label>Document PDF</label>
                      <input
                        type="file"
                        accept="application/pdf"
                        className="form-control-file"
                        onChange={(e) => onPickFile(e.target.files?.[0] ?? null)}
                      />
                      {uploading && <p className="text-muted mt-2 mb-0">Se analizează documentul…</p>}
                      {anchor &&
                        (anchor.found ? (
                          <div className="alert alert-success mt-2 mb-0 py-2">
                            ✓ Loc de semnătură detectat (pagina {anchor.pages.join(", ")}).
                          </div>
                        ) : (
                          <div className="alert alert-warning mt-2 mb-0 py-2">
                            ⚠ Eticheta „{anchor.anchor}” nu a fost găsită. Verifică dacă PDF-ul conține
                            text real (nu imagine scanată).
                          </div>
                        ))}
                    </div>
                    <div className="form-group">
                      <label>Subiect email</label>
                      <input
                        className="form-control"
                        value={emailSubject}
                        onChange={(e) => setEmailSubject(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>Mesaj (opțional)</label>
                      <textarea
                        className="form-control"
                        rows={3}
                        value={emailMessage}
                        onChange={(e) => setEmailMessage(e.target.value)}
                      />
                    </div>
                    <div className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        id="signInOrder"
                        checked={signInOrder}
                        onChange={(e) => setSignInOrder(e.target.checked)}
                      />
                      <label className="form-check-label" htmlFor="signInOrder">
                        Semnare în ordine (secvențial)
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div className="card">
                  <div className="card-header">
                    <h3 className="card-title mb-0">2. Semnatari</h3>
                  </div>
                  <div className="card-body">
                    {recipients.map((r, i) => (
                      <div className="form-row align-items-center mb-2" key={r.id}>
                        <div className="col-auto text-muted">{i + 1}.</div>
                        <div className="col">
                          <input
                            className="form-control form-control-sm"
                            placeholder="Nume"
                            value={r.name}
                            onChange={(e) => updateRecipient(r.id, { name: e.target.value })}
                          />
                        </div>
                        <div className="col">
                          <input
                            className="form-control form-control-sm"
                            placeholder="email@exemplu.ro"
                            value={r.email}
                            onChange={(e) => updateRecipient(r.id, { email: e.target.value })}
                          />
                        </div>
                        <div className="col-auto">
                          {recipients.length > 1 && (
                            <button
                              className="btn btn-outline-danger btn-xs"
                              onClick={() => setRecipients((rs) => rs.filter((x) => x.id !== r.id))}
                            >
                              <i className="fas fa-times" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                    <button
                      className="btn btn-link p-0"
                      onClick={() => setRecipients((rs) => [...rs, newRecipient()])}
                    >
                      + Adaugă semnatar
                    </button>
                  </div>
                  <div className="card-footer text-right">
                    <button
                      className="btn btn-primary"
                      disabled={!fileName || uploading || submitting || validRecipients.length === 0}
                      onClick={submit}
                    >
                      {submitting ? "Se trimite…" : "Trimite spre semnare"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
