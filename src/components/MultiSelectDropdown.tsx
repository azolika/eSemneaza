"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  options: string[];
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}

// A Bootstrap-style multi-select dropdown: a button showing the selection summary that opens a
// checkbox list (like the "None selected" control in the current app). Self-contained, no jQuery.
export default function MultiSelectDropdown({
  options,
  value,
  onChange,
  placeholder = "None selected",
}: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const toggle = (opt: string) => {
    onChange(value.includes(opt) ? value.filter((v) => v !== opt) : [...value, opt]);
  };

  const label =
    value.length === 0
      ? placeholder
      : value.length === 1
        ? value[0]
        : `${value.length} selecționate`;

  return (
    <div className="position-relative" ref={ref}>
      <button
        type="button"
        className="form-control text-left d-flex align-items-center"
        onClick={() => setOpen((o) => !o)}
      >
        <span className={value.length ? "" : "text-muted"} style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {label}
        </span>
        <i className="fas fa-caret-down ml-auto text-muted" />
      </button>
      {open && (
        <div
          className="border rounded bg-white shadow-sm"
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            zIndex: 1060,
            maxHeight: 220,
            overflowY: "auto",
          }}
        >
          {options.map((opt) => (
            <label
              key={opt}
              className="d-flex align-items-center px-2 py-1 mb-0"
              style={{ cursor: "pointer" }}
            >
              <input
                type="checkbox"
                className="mr-2"
                checked={value.includes(opt)}
                onChange={() => toggle(opt)}
              />
              <span style={{ fontSize: 14 }}>{opt}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
