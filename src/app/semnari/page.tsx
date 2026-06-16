"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client";
import type { SignRequestSummary } from "@/lib/types";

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

function fmt(value: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString("ro-RO");
}

export default function SemnariPage() {
  const [requests, setRequests] = useState<SignRequestSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setRequests(await api<SignRequestSummary[]>("/api/requests"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Eroare necunoscută");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <>
      <div className="content-header">
        <div className="container-fluid">
          <div className="row mb-2">
            <div className="col-sm-6">
              <h1 className="m-0">Semnări</h1>
            </div>
            <div className="col-sm-6">
              <ol className="breadcrumb float-sm-right">
                <li className="breadcrumb-item">
                  <Link href="/">Acasă</Link>
                </li>
                <li className="breadcrumb-item active">Semnări</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      <section className="content">
        <div className="container-fluid">
          <div className="card">
            <div className="card-header d-flex align-items-center">
              <h3 className="card-title mb-0">Cereri de semnare</h3>
              <button className="btn btn-default btn-sm ml-auto" onClick={load}>
                <i className="fas fa-sync mr-1" /> Reîmprospătează
              </button>
            </div>
            <div className="card-body table-responsive p-0">
              {loading && <p className="p-3 text-muted mb-0">Se încarcă…</p>}

              {error && (
                <div className="alert alert-danger m-3">
                  <p className="mb-1 font-weight-bold">Nu am putut încărca cererile.</p>
                  <p className="mb-0">{error}</p>
                </div>
              )}

              {requests && requests.length === 0 && !error && (
                <p className="p-3 text-muted mb-0">
                  Nu există încă nicio cerere. Trimite un contract din pagina{" "}
                  <Link href="/">Contracte</Link>.
                </p>
              )}

              {requests && requests.length > 0 && (
                <table className="table table-hover table-striped mb-0">
                  <thead>
                    <tr>
                      <th>Document</th>
                      <th>Stare</th>
                      <th>Creat</th>
                      <th>Finalizat</th>
                      <th className="text-right">Acțiuni</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((r) => (
                      <tr key={r.id}>
                        <td className="font-weight-bold">{r.docName}</td>
                        <td>
                          <StatusBadge status={r.status} />
                        </td>
                        <td className="text-muted">{fmt(r.createdAt)}</td>
                        <td className="text-muted">{fmt(r.completedAt)}</td>
                        <td className="text-right">
                          <Link href={`/requests/${r.id}`} className="btn btn-primary btn-xs">
                            <i className="fas fa-eye mr-1" /> Detalii
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
