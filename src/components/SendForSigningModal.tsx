"use client";

import { useState } from "react";
import { api } from "@/lib/client";

interface Props {
  contractId: string;
  contractLabel: string;
  defaultName: string;
  defaultEmail: string;
  defaultPhone: string;
  onClose: () => void;
  onSent?: () => void;
}

// Reusable "Trimite spre semnare" (eSemneaza) modal: collects signer details + optional SMS OTP
// and creates the sign request via /api/contracts/send.
export default function SendForSigningModal({
  contractId,
  contractLabel,
  defaultName,
  defaultEmail,
  defaultPhone,
  onClose,
  onSent,
}: Props) {
  const [signerName, setSignerName] = useState(defaultName);
  const [signerEmail, setSignerEmail] = useState(defaultEmail);
  const [otp, setOtp] = useState(true);
  const [signerPhone, setSignerPhone] = useState(defaultPhone);
  const [autoSign, setAutoSign] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentInfo, setSentInfo] = useState<{
    requestId: string;
    signUrl: string | null;
    providerAutoSign?: { ok: boolean; message: string };
  } | null>(null);

  async function send() {
    setSending(true);
    setError(null);
    try {
      const res = await api<{
        requestId: string;
        signUrl: string | null;
        providerAutoSign?: { ok: boolean; message: string };
      }>("/api/contracts/send", {
        method: "POST",
        body: JSON.stringify({
          contractId,
          signerName,
          signerEmail,
          otp,
          signerPhone: otp ? signerPhone : undefined,
          autoSign,
        }),
      });
      setSentInfo(res);
      onSent?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Eroare la trimitere");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <div className="modal fade show" style={{ display: "block" }} role="dialog">
        <div className="modal-dialog" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Trimite spre semnare</h5>
              <button type="button" className="close" onClick={onClose}>
                <span>&times;</span>
              </button>
            </div>
            <div className="modal-body">
              <p className="mb-3 text-muted">{contractLabel}</p>

              {sentInfo ? (
                <div className="alert alert-success mb-0">
                  <p className="mb-1">
                    <i className="fas fa-check-circle mr-1" /> Trimis. ID cerere:{" "}
                    <code>{sentInfo.requestId}</code>
                  </p>
                  {sentInfo.providerAutoSign && (
                    <p className={`mb-1 ${sentInfo.providerAutoSign.ok ? "text-success" : "text-danger"}`}>
                      <i className={`fas ${sentInfo.providerAutoSign.ok ? "fa-check" : "fa-exclamation-triangle"} mr-1`} />
                      CargoTrack: {sentInfo.providerAutoSign.message}
                    </p>
                  )}
                  {sentInfo.signUrl && (
                    <a href={sentInfo.signUrl} target="_blank" rel="noreferrer">
                      Deschide link-ul de semnare
                    </a>
                  )}
                </div>
              ) : (
                <>
                  {error && <div className="alert alert-danger">{error}</div>}
                  <div className="form-group">
                    <label>Nume semnatar</label>
                    <input
                      className="form-control"
                      value={signerName}
                      onChange={(e) => setSignerName(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Email semnatar</label>
                    <input
                      className="form-control"
                      type="email"
                      value={signerEmail}
                      onChange={(e) => setSignerEmail(e.target.value)}
                    />
                    <small className="form-text text-muted">Preluat din fișa clientului.</small>
                  </div>
                  <div className="form-group mb-0">
                    <div className="custom-control custom-switch">
                      <input
                        type="checkbox"
                        className="custom-control-input"
                        id="otpSwitchSend"
                        checked={otp}
                        onChange={(e) => setOtp(e.target.checked)}
                      />
                      <label className="custom-control-label" htmlFor="otpSwitchSend">
                        Verificare prin SMS (OTP)
                      </label>
                    </div>
                    {otp && (
                      <div className="mt-2">
                        <label>Telefon semnatar</label>
                        <input
                          className="form-control"
                          placeholder="+40 7xx xxx xxx"
                          value={signerPhone}
                          onChange={(e) => setSignerPhone(e.target.value)}
                        />
                        <small className="form-text text-muted">
                          Format internațional. Gol = semnatarul îl introduce la semnare.
                        </small>
                      </div>
                    )}
                  </div>

                  <div className="custom-control custom-switch mt-3">
                    <input
                      type="checkbox"
                      className="custom-control-input"
                      id="autoSignSwitch"
                      checked={autoSign}
                      onChange={(e) => setAutoSign(e.target.checked)}
                    />
                    <label className="custom-control-label" htmlFor="autoSignSwitch">
                      CargoTrack semnează automat (vânzător/prestator)
                    </label>
                    <small className="form-text text-muted">
                      Aplică automat semnătura CargoTrack; clientul semnează doar partea sa.
                    </small>
                  </div>
                </>
              )}
            </div>
            <div className="modal-footer">
              {sentInfo ? (
                <button className="btn btn-primary" onClick={onClose}>
                  Închide
                </button>
              ) : (
                <>
                  <button className="btn btn-default" onClick={onClose} disabled={sending}>
                    Anulează
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={send}
                    disabled={sending || !signerName.trim() || !signerEmail.trim()}
                  >
                    {sending ? "Se trimite…" : "Trimite"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  );
}
