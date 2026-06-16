"use client";

import { useEffect, useState } from "react";

// Top navbar (AdminLTE) with a live clock and decorative buttons mirroring the current app.
export default function Navbar() {
  const [now, setNow] = useState("");
  useEffect(() => {
    const tick = () => setNow(new Date().toLocaleTimeString("ro-RO"));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <nav className="main-header navbar navbar-expand cts-navbar">
      <ul className="navbar-nav">
        <li className="nav-item">
          <a className="nav-link" data-widget="pushmenu" href="#" role="button">
            <i className="fas fa-bars" />
          </a>
        </li>
        <li className="nav-item d-none d-sm-inline-block">
          <span className="nav-link font-weight-bold">CargoTrack — CTS Admin</span>
        </li>
        <li className="nav-item d-none d-md-inline-block">
          <span className="nav-link">
            <i className="far fa-clock mr-1" /> {now}
          </span>
        </li>
      </ul>

      <ul className="navbar-nav ml-auto">
        <li className="nav-item">
          <a href="#" className="nav-link" onClick={(e) => e.preventDefault()} title="Caută">
            <i className="fas fa-search" />
          </a>
        </li>
        <li className="nav-item">
          <a href="#" className="nav-link" onClick={(e) => e.preventDefault()} title="Notificări">
            <i className="far fa-bell" />
            <span className="badge badge-warning navbar-badge">3</span>
          </a>
        </li>
        <li className="nav-item">
          <a href="#" className="nav-link" onClick={(e) => e.preventDefault()} title="Limba">
            <i className="fas fa-globe mr-1" /> RO
          </a>
        </li>
        <li className="nav-item">
          <button className="btn btn-success btn-sm my-2 mr-2" disabled>
            <i className="fas fa-save mr-1" /> Salvează
          </button>
        </li>
        <li className="nav-item">
          <span className="nav-link">
            <i className="far fa-user mr-1" /> CTS Admin
          </span>
        </li>
      </ul>
    </nav>
  );
}
