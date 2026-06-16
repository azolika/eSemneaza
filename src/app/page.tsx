"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CLIENTS } from "@/lib/clients";

export default function ClientsPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CLIENTS;
    return CLIENTS.filter((c) =>
      [c.name, c.accountNo, c.address, c.contactPerson].some((v) => v.toLowerCase().includes(q)),
    );
  }, [query]);

  return (
    <>
      <div className="content-header">
        <div className="container-fluid">
          <div className="row mb-2">
            <div className="col-sm-6">
              <h1 className="m-0">Clienți</h1>
            </div>
            <div className="col-sm-6">
              <ol className="breadcrumb float-sm-right">
                <li className="breadcrumb-item">Clienți</li>
                <li className="breadcrumb-item active">Administrare</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      <section className="content">
        <div className="container-fluid">
          <div className="card">
            <div className="card-header d-flex align-items-center">
              <h3 className="card-title mb-0">Listă clienți</h3>
              <input
                className="form-control form-control-sm ml-auto"
                placeholder="Caută…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{ width: 240 }}
              />
            </div>
            <div className="card-body table-responsive p-0">
              <table className="table table-hover table-striped mb-0">
                <thead>
                  <tr>
                    <th>Cont</th>
                    <th>Companie</th>
                    <th>Adresă</th>
                    <th>Persoană de contact</th>
                    <th className="text-right">Acțiuni</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (
                    <tr
                      key={c.id}
                      style={{ cursor: "pointer" }}
                      onClick={() => router.push(`/clients/${c.id}`)}
                    >
                      <td>{c.accountNo}</td>
                      <td className="font-weight-bold">{c.name}</td>
                      <td className="text-muted">{c.address}</td>
                      <td>
                        {c.contactPerson}{" "}
                        <span className="text-muted small">({c.contactPosition})</span>
                      </td>
                      <td className="text-right">
                        <span className="btn btn-outline-secondary btn-xs">
                          <i className="fas fa-folder-open mr-1" /> Deschide
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="card-footer text-muted small">
              Se afișează {filtered.length} din {CLIENTS.length} clienți
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
