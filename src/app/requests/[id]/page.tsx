"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/client";
import type { SignRequestDetail } from "@/lib/types";

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, [string, string]> = {
    IN_PROGRESS: ["badge-warning", "În curs"],
    COMPLETED: ["badge-success", "Finalizat"],
    CANCELED: ["badge-secondary", "Anulat"],
    DECLINED: ["badge-danger", "Refuzat"],
    REJECTED: ["badge-danger", "Respins"],
  };
  const [cls, label] = map[status] ?? ["badge-info", status];
  return <span className={`badge ${cls}`}>{label}</span>;
}

// Localize recipient-level signature status values to Romanian.
function sigStatusLabel(status?: string | null, signed?: boolean): string {
  if (!status) return signed ? "Semnat" : "În așteptare";
  const map: Record<string, string> = {
    SIGNED: "Semnat",
    PENDING: "În așteptare",
    WAITING: "În așteptare",
    NOT_SIGNED: "În așteptare",
    VIEWED: "Vizualizat",
    OPENED: "Vizualizat",
    DECLINED: "Refuzat",
    REJECTED: "Respins",
  };
  return map[status.toUpperCase()] ?? status;
}

function fmt(value: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString("ro-RO");
}

export default function RequestDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  interface ArchiveStatus {
    archived: boolean;
    hasDocument: boolean;
    hasCertificate: boolean;
    archivedAt: string | null;
    docName: string | null;
  }

  const [detail, setDetail] = useState<SignRequestDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [archive, setArchive] = useState<ArchiveStatus | null>(null);

  const load = useCallback(async () => {
    try {
      const d = await api<SignRequestDetail>(`/api/requests/${id}`);
      setDetail(d);
      setError(null);
      // Once completed, ensure the signed document + certificate are archived in our system.
      // This is the polling fallback; in production the webhook archives it in real time.
      if (d.status === "COMPLETED") {
        let a = await api<ArchiveStatus>(`/api/requests/${id}/archive`);
        if (!a.archived) {
          a = await api<ArchiveStatus>(`/api/requests/${id}/archive`, { method: "POST" });
        }
        setArchive(a);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Eroare");
    }
  }, [id]);

  useEffect(() => {
    load();
    const t = setInterval(load, 8000); // live status polling for the demo
    return () => clearInterval(t);
  }, [load]);

  async function remind(recipientId: string) {
    setBusy(`remind-${recipientId}`);
    setNotice(null);
    try {
      await api(`/api/recipients/${recipientId}/remind`, { method: "POST" });
      setNotice("Memento trimis.");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Eroare la memento");
    } finally {
      setBusy(null);
    }
  }

  async function cancel() {
    if (!confirm("Sigur anulezi această cerere? Acțiunea nu poate fi reluată.")) return;
    setBusy("cancel");
    setNotice(null);
    try {
      await api(`/api/requests/${id}/cancel`, { method: "POST" });
      setNotice("Cererea a fost anulată.");
      await load();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Eroare la anulare");
    } finally {
      setBusy(null);
    }
  }

  function download(kind: "completed" | "certificate") {
    // Download via our own proxy endpoint — the signed Google Cloud Storage URL stays server-side.
    window.open(`/api/requests/${id}/download?type=${kind}`, "_blank", "noopener");
  }

  const isCompleted = detail?.status === "COMPLETED";
  const isInProgress = detail?.status === "IN_PROGRESS";

  return (
    <>
      <div className="content-header">
        <div className="container-fluid">
          <div className="row mb-2">
            <div className="col-sm-6">
              <h1 className="m-0">Detalii cerere</h1>
            </div>
            <div className="col-sm-6">
              <ol className="breadcrumb float-sm-right">
                <li className="breadcrumb-item">
                  <Link href="/semnari">Semnări</Link>
                </li>
                <li className="breadcrumb-item active">Detalii</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      <section className="content">
        <div className="container-fluid">
          {error && (
            <div className="alert alert-danger">
              {error} — <Link href="/semnari">înapoi la listă</Link>
            </div>
          )}

          {!detail && !error && <p className="text-muted">Se încarcă…</p>}

          {detail && (
            <>
              <div className="card">
                <div className="card-header d-flex align-items-center">
                  <h3 className="card-title mb-0">
                    {detail.docName} <StatusBadge status={detail.status} />
                  </h3>
                  <div className="ml-auto">
                    {isCompleted && (
                      <>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => download("completed")}
                          disabled={busy === "completed"}
                        >
                          <i className="fas fa-download mr-1" /> Document semnat
                        </button>
                        <button
                          className="btn btn-default btn-sm ml-2"
                          onClick={() => download("certificate")}
                          disabled={busy === "certificate"}
                        >
                          <i className="fas fa-certificate mr-1" /> Certificat
                        </button>
                      </>
                    )}
                    {isInProgress && (
                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={cancel}
                        disabled={busy === "cancel"}
                      >
                        <i className="fas fa-ban mr-1" /> Anulează
                      </button>
                    )}
                  </div>
                </div>
                <div className="card-body">
                  <p className="text-muted mb-0">
                    Creat: {fmt(detail.createdAt)}
                    {detail.completedAt ? ` · Finalizat: ${fmt(detail.completedAt)}` : ""}
                  </p>
                  {notice && <div className="alert alert-info mt-3 mb-0">{notice}</div>}
                </div>
              </div>

              {archive?.archived && (
                <div className="card">
                  <div className="card-header">
                    <h3 className="card-title mb-0">
                      <i className="fas fa-box-archive mr-1" /> Arhivă
                    </h3>
                  </div>
                  <div className="card-body">
                    <p className="text-muted">
                      Documentul semnat a fost arhivat automat în sistemul CTS
                      {archive.archivedAt ? ` la ${fmt(archive.archivedAt)}` : ""}.
                    </p>
                    {archive.hasDocument && (
                      <a
                        className="btn btn-success btn-sm"
                        href={`/api/archive/${id}?type=document`}
                      >
                        <i className="fas fa-file-pdf mr-1" /> Document semnat (arhivă)
                      </a>
                    )}
                    {archive.hasCertificate && (
                      <a
                        className="btn btn-default btn-sm ml-2"
                        href={`/api/archive/${id}?type=certificate`}
                      >
                        <i className="fas fa-certificate mr-1" /> Certificat (arhivă)
                      </a>
                    )}
                  </div>
                </div>
              )}

              <div className="card">
                <div className="card-header">
                  <h3 className="card-title mb-0">Semnatari</h3>
                </div>
                <div className="card-body table-responsive p-0">
                  <table className="table table-striped mb-0">
                    <thead>
                      <tr>
                        <th>Semnatar</th>
                        <th>Stare</th>
                        <th>Semnat la</th>
                        <th className="text-right">Acțiuni</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detail.recipients.map((r) => {
                        const signed = !!r.signedAt || r.sigStatus === "SIGNED";
                        return (
                          <tr key={r.id}>
                            <td>
                              <div className="font-weight-bold">{r.name}</div>
                              <div className="text-muted small">{r.email ?? r.phone}</div>
                            </td>
                            <td>{sigStatusLabel(r.sigStatus, signed)}</td>
                            <td className="text-muted">{r.signedAt ? fmt(r.signedAt) : "—"}</td>
                            <td className="text-right">
                              {isInProgress && !signed && (
                                <button
                                  className="btn btn-outline-primary btn-xs"
                                  onClick={() => remind(r.id)}
                                  disabled={busy === `remind-${r.id}`}
                                >
                                  <i className="fas fa-bell mr-1" /> Memento
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
