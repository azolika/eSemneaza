"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api } from "@/lib/client";
import { getClient } from "@/lib/clients";
import { FIRME, MODULE_SUPLIMENTARE, PACHETE, SABLON_GROUPS } from "@/lib/catalog";
import type { Contract } from "@/lib/contracts";
import SendForSigningModal from "@/components/SendForSigningModal";
import MultiSelectDropdown from "@/components/MultiSelectDropdown";

// Decorative client tabs (mirror the current CTS Admin); only "Contracts" is wired up.
const TABS = [
  "General info", "Accounts", "Devices", "Assets", "Users", "Tasks", "Call & email log",
  "Contact log", "Change log", "Drivers", "Vehicles", "Partners", "Cost vs Income",
  "Driver documents", "Vehicle documents", "Invoices", "Financial", "Payments", "Packages",
  "Modules", "Contracts", "HU-GO RBL", "HU-GO EBL", "BGTOLL RBL", "Addresses", "Compensation",
  "carGObox BTN", "T4Europe invoices", "T4E client balance log", "CPCB", "carGObox", "ITS C10a Log",
];

type StatusMap = Record<
  string,
  { requestId: string; status: string; archived: boolean }
>;

function SignBadge({ status }: { status?: string }) {
  if (!status) return null;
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

export default function ClientDetailPage() {
  const params = useParams<{ id: string }>();
  const client = getClient(params.id);

  const [contracts, setContracts] = useState<Contract[]>([]);
  const [statuses, setStatuses] = useState<StatusMap>({});
  const [showAdd, setShowAdd] = useState(false);
  const [sendTarget, setSendTarget] = useState<{ id: string; label: string } | null>(null);

  // Add-contract form state
  const [firma, setFirma] = useState(FIRME[0]);
  const [sablon, setSablon] = useState("");
  const [pachet, setPachet] = useState("");
  const [adresa, setAdresa] = useState(client?.address ?? "");
  const [modules, setModules] = useState<string[]>([]);
  const [active, setActive] = useState(true);
  const [esign, setEsign] = useState(true);
  const [creating, setCreating] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!client) return;
    const [list, st] = await Promise.all([
      api<Contract[]>(`/api/contracts?clientId=${client.id}`),
      api<StatusMap>("/api/contracts/status").catch(() => ({}) as StatusMap),
    ]);
    setContracts(list);
    setStatuses(st);
  }, [client]);

  useEffect(() => {
    load();
  }, [load]);

  const derivedUser = useMemo(
    () => (client ? client.name.split(" ")[0].toLowerCase() + "trans" : ""),
    [client],
  );

  if (!client) {
    return (
      <section className="content">
        <div className="container-fluid">
          <div className="alert alert-danger mt-3">
            Client negăsit. <Link href="/">Înapoi la clienți</Link>
          </div>
        </div>
      </section>
    );
  }

  function openAdd() {
    setFirma(FIRME[0]);
    setSablon("");
    setPachet("");
    setAdresa(client!.address);
    setModules([]);
    setActive(true);
    setEsign(true);
    setAddError(null);
    setShowAdd(true);
  }

  async function createContract(): Promise<Contract | null> {
    setCreating(true);
    setAddError(null);
    try {
      const created = await api<Contract>("/api/contracts", {
        method: "POST",
        body: JSON.stringify({
          clientId: client!.id,
          firma,
          title: sablon || pachet || "Contract",
          pkg: pachet || sablon || "Servicii",
          active,
        }),
      });
      await load();
      return created;
    } catch (e) {
      setAddError(e instanceof Error ? e.message : "Eroare la adăugare");
      return null;
    } finally {
      setCreating(false);
    }
  }

  async function onAdd() {
    const created = await createContract();
    if (created) setShowAdd(false);
  }

  async function onAddAndSend() {
    const created = await createContract();
    if (!created) return;
    setShowAdd(false);
    if (esign) {
      setSendTarget({ id: created.id, label: `${created.title} — ${created.company}` });
    }
  }

  return (
    <>
      <div className="content-header">
        <div className="container-fluid">
          <div className="row mb-2">
            <div className="col-sm-7">
              <h1 className="m-0">
                {client.name}{" "}
                <small className="text-muted">numar cont: {client.accountNo}</small>
              </h1>
            </div>
            <div className="col-sm-5">
              <ol className="breadcrumb float-sm-right">
                <li className="breadcrumb-item">
                  <Link href="/">Clienți</Link>
                </li>
                <li className="breadcrumb-item">Administrare</li>
                <li className="breadcrumb-item active">{client.name}</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      <section className="content">
        <div className="container-fluid">
          {/* Tab strip */}
          <ul className="nav nav-pills flex-wrap mb-3" style={{ gap: 4 }}>
            {TABS.map((t) => (
              <li className="nav-item" key={t}>
                <a
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  className={`nav-link py-1 px-2 ${t === "Contracts" ? "active" : "text-muted"}`}
                  style={{ fontSize: 13 }}
                >
                  {t}
                </a>
              </li>
            ))}
          </ul>

          {/* Contracts tab content */}
          <button className="btn btn-primary mb-3" onClick={openAdd}>
            Adauga contract
          </button>

          <div className="card">
            <div className="card-body p-0" style={{ borderTop: "3px solid #dc3545" }}>
              {contracts.length === 0 ? (
                <p className="text-muted p-3 mb-0">Niciun contract.</p>
              ) : (
                <ul className="list-group list-group-flush">
                  {contracts.map((c) => {
                    const st = statuses[c.id];
                    return (
                      <li key={c.id} className="list-group-item d-flex align-items-center">
                        <i className="fas fa-chevron-right text-primary mr-2" />
                        <span className="font-weight-bold">{c.title}</span>
                        <span className="ml-3">
                          <SignBadge status={st?.status} />
                        </span>
                        <span className="ml-auto d-flex align-items-center" style={{ gap: 6 }}>
                          <span className="badge badge-primary" style={{ fontSize: 12 }}>
                            {c.price.toFixed(2)} {c.currency}
                          </span>
                          <span className="badge badge-light border">x {c.qty}</span>
                          <span className="badge badge-success" style={{ fontSize: 12 }}>
                            {(c.price * c.qty).toFixed(2)} {c.currency}
                          </span>

                          {st?.status !== "COMPLETED" && (
                            <button
                              className="btn btn-outline-primary btn-xs ml-2"
                              title="Trimite spre semnare"
                              onClick={() =>
                                setSendTarget({ id: c.id, label: `${c.title} — ${c.company}` })
                              }
                            >
                              <i className="fas fa-signature mr-1" /> Semnare
                            </button>
                          )}
                          {st && (
                            <Link
                              href={`/requests/${st.requestId}`}
                              className="btn btn-outline-secondary btn-xs"
                              title="Vezi cererea"
                            >
                              <i className="fas fa-eye" />
                            </Link>
                          )}
                          {st?.archived && (
                            <a
                              href={`/api/archive/${st.requestId}?type=document`}
                              className="btn btn-outline-success btn-xs"
                              title="Document semnat (arhivă)"
                            >
                              <i className="fas fa-file-pdf" />
                            </a>
                          )}
                          <button className="btn btn-link text-secondary btn-xs" disabled title="Editează">
                            <i className="fas fa-pen" />
                          </button>
                          <button className="btn btn-link text-danger btn-xs" disabled title="Șterge">
                            <i className="fas fa-times" />
                          </button>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Adauga contract modal */}
      {showAdd && (
        <>
          <div className="modal fade show" style={{ display: "block" }} role="dialog">
            <div className="modal-dialog" role="document">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Adauga contract</h5>
                  <button type="button" className="close" onClick={() => setShowAdd(false)}>
                    <span>&times;</span>
                  </button>
                </div>
                <div className="modal-body">
                  {addError && <div className="alert alert-danger">{addError}</div>}

                  <div className="form-group">
                    <label>Firma</label>
                    <select className="form-control" value={firma} onChange={(e) => setFirma(e.target.value)}>
                      {FIRME.map((f) => (
                        <option key={f}>{f}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Sablon</label>
                    <select className="form-control" value={sablon} onChange={(e) => setSablon(e.target.value)}>
                      <option value="" />
                      {SABLON_GROUPS.map((g) => (
                        <optgroup key={g.group} label={g.group}>
                          {g.items.map((it) => (
                            <option key={it} value={it}>
                              {it}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Pachet</label>
                    <select className="form-control" value={pachet} onChange={(e) => setPachet(e.target.value)}>
                      <option value="" />
                      {PACHETE.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Adresa client</label>
                    <select className="form-control" value={adresa} onChange={(e) => setAdresa(e.target.value)}>
                      <option>{client.address}</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Module suplimentare</label>
                    <MultiSelectDropdown
                      options={MODULE_SUPLIMENTARE}
                      value={modules}
                      onChange={setModules}
                    />
                  </div>

                  <div className="form-group">
                    <label>Utilizatorii care vor primi drepturi derivate din noul contract</label>
                    <select className="form-control" defaultValue={derivedUser}>
                      <option>{derivedUser}</option>
                    </select>
                  </div>

                  <div className="form-check mb-2">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id="contractActiv"
                      checked={active}
                      onChange={(e) => setActive(e.target.checked)}
                    />
                    <label className="form-check-label" htmlFor="contractActiv">
                      Contract activ
                    </label>
                  </div>

                  <div className="custom-control custom-switch">
                    <input
                      type="checkbox"
                      className="custom-control-input"
                      id="esignSwitch"
                      checked={esign}
                      onChange={(e) => setEsign(e.target.checked)}
                    />
                    <label className="custom-control-label" htmlFor="esignSwitch">
                      Semnare electronică prin eSemnează
                    </label>
                    <small className="form-text text-muted">
                      Dezactivează pentru contracte care se semnează clasic (ex. valoare mare).
                    </small>
                  </div>
                </div>
                <div className="modal-footer justify-content-between">
                  <button className="btn btn-default" onClick={() => setShowAdd(false)} disabled={creating}>
                    Inchide
                  </button>
                  <div>
                    <button className="btn btn-danger mr-2" onClick={onAddAndSend} disabled={creating}>
                      {creating ? "…" : "Adauga si trimite"}
                    </button>
                    <button className="btn btn-success" onClick={onAdd} disabled={creating}>
                      {creating ? "…" : "Adauga contract"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show" />
        </>
      )}

      {/* Trimite spre semnare modal */}
      {sendTarget && (
        <SendForSigningModal
          contractId={sendTarget.id}
          contractLabel={sendTarget.label}
          defaultName={client.contactPerson}
          defaultEmail={client.email}
          defaultPhone={client.phone}
          onClose={() => setSendTarget(null)}
          onSent={load}
        />
      )}
    </>
  );
}
