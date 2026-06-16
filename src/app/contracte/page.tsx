"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client";
import { getClient } from "@/lib/clients";
import type { Contract } from "@/lib/contracts";
import SendForSigningModal from "@/components/SendForSigningModal";

type StatusMap = Record<string, { requestId: string; status: string; archived: boolean }>;

function SignBadge({ status }: { status?: string }) {
  if (!status) return <span className="badge badge-light border">Netrimis</span>;
  const map: Record<string, [string, string]> = {
    IN_PROGRESS: ["badge-warning", "În curs"],
    COMPLETED: ["badge-success", "Semnat"],
    CANCELED: ["badge-secondary", "Anulat"],
    DECLINED: ["badge-danger", "Refuzat"],
    REJECTED: ["badge-danger", "Respins"],
  };
  const [cls, label] = map[status] ?? ["badge-info", status];
  return <span className={`badge ${cls}`}>{label}</span>;
}

export default function ContractePage() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [statuses, setStatuses] = useState<StatusMap>({});
  const [query, setQuery] = useState("");
  const [sendTarget, setSendTarget] = useState<Contract | null>(null);

  const load = useCallback(async () => {
    const [list, st] = await Promise.all([
      api<Contract[]>("/api/contracts"),
      api<StatusMap>("/api/contracts/status").catch(() => ({}) as StatusMap),
    ]);
    setContracts(list);
    setStatuses(st);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return contracts;
    return contracts.filter((c) =>
      [c.company, c.number, c.pkg, c.title].some((v) => v.toLowerCase().includes(q)),
    );
  }, [contracts, query]);

  const targetClient = sendTarget ? getClient(sendTarget.clientId) : undefined;

  return (
    <>
      <div className="content-header">
        <div className="container-fluid">
          <div className="row mb-2">
            <div className="col-sm-6">
              <h1 className="m-0">Contracte</h1>
            </div>
            <div className="col-sm-6">
              <ol className="breadcrumb float-sm-right">
                <li className="breadcrumb-item">
                  <Link href="/">Acasă</Link>
                </li>
                <li className="breadcrumb-item active">Contracte</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      <section className="content">
        <div className="container-fluid">
          <div className="card">
            <div className="card-header d-flex align-items-center">
              <h3 className="card-title mb-0">Toate contractele</h3>
              <input
                className="form-control form-control-sm ml-auto"
                placeholder="Caută…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{ width: 240 }}
              />
            </div>
            <div className="card-body table-responsive p-0">
              <table className="table table-hover table-striped table-sm text-nowrap mb-0">
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>Companie</th>
                    <th>Adresă</th>
                    <th>Contract</th>
                    <th>Pachet</th>
                    <th>Perioadă</th>
                    <th className="text-right">Preț</th>
                    <th>Semnare</th>
                    <th className="text-right">Acțiuni</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => {
                    const st = statuses[c.id];
                    return (
                      <tr key={c.id}>
                        <td>{c.date}</td>
                        <td className="font-weight-bold">
                          <Link href={`/clients/${c.clientId}`}>{c.company}</Link>
                        </td>
                        <td className="text-muted">{c.address}</td>
                        <td>{c.number}</td>
                        <td>{c.pkg}</td>
                        <td>{c.period}</td>
                        <td className="text-right">
                          {c.price.toFixed(2)} {c.currency}
                        </td>
                        <td>
                          <SignBadge status={st?.status} />
                        </td>
                        <td className="text-right text-nowrap">
                          <button
                            className="btn btn-primary btn-xs"
                            onClick={() => setSendTarget(c)}
                            disabled={st?.status === "COMPLETED"}
                            title={
                              st?.status === "COMPLETED"
                                ? "Document deja semnat"
                                : "Trimite spre semnare"
                            }
                          >
                            <i className="fas fa-signature mr-1" /> Semnare
                          </button>
                          {st && (
                            <Link
                              href={`/requests/${st.requestId}`}
                              className="btn btn-outline-secondary btn-xs ml-1"
                              title="Vezi cererea"
                            >
                              <i className="fas fa-eye" />
                            </Link>
                          )}
                          {st?.archived && (
                            <a
                              href={`/api/archive/${st.requestId}?type=document`}
                              className="btn btn-outline-success btn-xs ml-1"
                              title="Document semnat (arhivă)"
                            >
                              <i className="fas fa-file-pdf" />
                            </a>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="card-footer text-muted small">
              Se afișează {filtered.length} din {contracts.length} contracte
            </div>
          </div>
        </div>
      </section>

      {sendTarget && (
        <SendForSigningModal
          contractId={sendTarget.id}
          contractLabel={`${sendTarget.title} — ${sendTarget.company}`}
          defaultName={targetClient?.contactPerson ?? sendTarget.company}
          defaultEmail={targetClient?.email ?? ""}
          defaultPhone={targetClient?.phone ?? ""}
          onClose={() => setSendTarget(null)}
          onSent={load}
        />
      )}
    </>
  );
}
