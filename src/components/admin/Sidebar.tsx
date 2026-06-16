"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Decorative top-level items (from the current CTS Admin menu) — not wired up for the POC.
const DECOR_TOP = [
  { label: "Dashboard", icon: "fas fa-tachometer-alt" },
  { label: "KPI", icon: "fas fa-chart-line" },
  { label: "Rapoarte BI", icon: "fas fa-chart-bar" },
  { label: "Monitorizare live", icon: "fas fa-map-marked-alt" },
  { label: "Analize marketing", icon: "fas fa-bullhorn" },
  { label: "Operațiuni active", icon: "fas fa-stream" },
  { label: "Sarcini", icon: "fas fa-clipboard-list" },
  { label: "Notificări", icon: "fas fa-bell" },
  { label: "Arhivă", icon: "fas fa-archive" },
  { label: "Istoric", icon: "fas fa-history" },
  { label: "Rapoarte", icon: "fas fa-file-alt" },
];

const DECOR_BOTTOM = [
  { label: "Departamente", icon: "fas fa-building" },
  { label: "Importuri", icon: "fas fa-file-import" },
  { label: "Angajați", icon: "fas fa-users" },
  { label: "Șoferi & Vehicule", icon: "fas fa-truck" },
  { label: "Setări generale", icon: "fas fa-cog" },
  { label: "Export CSV", icon: "fas fa-file-csv" },
];

// Standalone "Clienți" item (top-level, not inside the Contracts section).
const clientsActive = (p: string) => p === "/" || p.startsWith("/clients");

// The working "Contracts" section.
const CONTRACTS_CHILDREN: {
  href: string;
  label: string;
  icon: string;
  match: (p: string) => boolean;
}[] = [
  { href: "/contracte", label: "Contracte", icon: "far fa-circle", match: (p) => p.startsWith("/contracte") },
  { href: "/semnari", label: "Semnări", icon: "far fa-circle", match: (p) => p.startsWith("/semnari") },
  { href: "/new", label: "Document nou", icon: "far fa-circle", match: (p) => p.startsWith("/new") },
];

function DecorItem({ label, icon }: { label: string; icon: string }) {
  return (
    <li className="nav-item">
      <a href="#" className="nav-link" onClick={(e) => e.preventDefault()}>
        <i className={`nav-icon ${icon}`} />
        <p>{label}</p>
      </a>
    </li>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const inContractsSection =
    CONTRACTS_CHILDREN.some((c) => c.match(pathname)) || pathname.startsWith("/requests");

  // Control the treeview open/close in React (don't rely on AdminLTE's jQuery widget, which
  // doesn't reliably bind to React-rendered markup).
  const [open, setOpen] = useState(inContractsSection);
  useEffect(() => {
    if (inContractsSection) setOpen(true);
  }, [inContractsSection]);

  return (
    <aside className="main-sidebar sidebar-dark-primary elevation-4">
      <Link href="/" className="brand-link">
        <span
          className="brand-image img-circle elevation-3 d-inline-flex align-items-center justify-content-center"
          style={{ width: 33, height: 33, marginLeft: 12, background: "#0e6655" }}
        >
          <strong className="text-white">C</strong>
        </span>
        <span className="brand-text font-weight-light">CargoTrack CTS</span>
      </Link>

      <div className="sidebar">
        <nav className="mt-2">
          <ul className="nav nav-pills nav-sidebar flex-column" data-widget="treeview" role="menu" data-accordion="false">
            {DECOR_TOP.map((d) => (
              <DecorItem key={d.label} {...d} />
            ))}

            {/* Clienți — top-level working item */}
            <li className="nav-item">
              <Link href="/" className={`nav-link ${clientsActive(pathname) ? "active" : ""}`}>
                <i className="nav-icon fas fa-address-book" />
                <p>Clienți</p>
              </Link>
            </li>

            {/* Contracts — working treeview */}
            <li className={`nav-item has-treeview ${open ? "menu-open" : ""}`}>
              <a
                href="#"
                className={`nav-link ${inContractsSection ? "active" : ""}`}
                onClick={(e) => {
                  e.preventDefault();
                  setOpen((o) => !o);
                }}
              >
                <i className="nav-icon fas fa-file-contract" />
                <p>
                  Contracts
                  <i className="right fas fa-angle-left" />
                </p>
              </a>
              <ul className="nav nav-treeview" style={{ display: open ? "block" : "none" }}>
                {CONTRACTS_CHILDREN.map((c) => (
                  <li key={c.href} className="nav-item">
                    <Link href={c.href} className={`nav-link ${c.match(pathname) ? "active" : ""}`}>
                      <i className={`nav-icon ${c.icon}`} />
                      <p>{c.label}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>

            {DECOR_BOTTOM.map((d) => (
              <DecorItem key={d.label} {...d} />
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
