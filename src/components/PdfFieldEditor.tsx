"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { Rnd } from "react-rnd";
import type { FieldType } from "@/lib/types";

// Load the pdf.js worker from a CDN so we don't need extra bundler config (fine for a POC).
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const RENDER_WIDTH = 760; // px width each page is rendered at

// A field as managed inside the editor. Geometry is stored as fractions (0..1) of the page,
// so it is independent of the on-screen render scale.
export interface EditorField {
  id: string;
  recipientId: string;
  pageIndex: number; // 0-based
  type: FieldType;
  xFrac: number;
  yFrac: number;
  wFrac: number;
  hFrac: number;
}

// Native page size in PDF points, captured on load (used later to convert to API coordinates).
export interface PageSize {
  pointW: number;
  pointH: number;
}

export interface RecipientLabel {
  id: string;
  name: string;
  color: string;
}

interface Props {
  file: File;
  recipients: RecipientLabel[];
  activeRecipientId: string | null;
  fields: EditorField[];
  onFieldsChange: (fields: EditorField[]) => void;
  onPagesMeasured: (sizes: PageSize[]) => void;
}

let fieldCounter = 0;
function nextId(): string {
  fieldCounter += 1;
  return `f${fieldCounter}`;
}

export default function PdfFieldEditor({
  file,
  recipients,
  activeRecipientId,
  fields,
  onFieldsChange,
  onPagesMeasured,
}: Props) {
  const [numPages, setNumPages] = useState(0);
  const [pageSizes, setPageSizes] = useState<PageSize[]>([]);

  const recipientById = useMemo(() => {
    const m = new Map<string, RecipientLabel>();
    recipients.forEach((r) => m.set(r.id, r));
    return m;
  }, [recipients]);

  const onDocumentLoad = useCallback(({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  }, []);

  const onPageLoad = useCallback(
    (pageIndex: number, page: { originalWidth: number; originalHeight: number }) => {
      setPageSizes((prev) => {
        const next = [...prev];
        next[pageIndex] = { pointW: page.originalWidth, pointH: page.originalHeight };
        return next;
      });
    },
    [],
  );

  // Notify the parent once every page has been measured. Done in an effect (not inside the
  // setPageSizes updater) so we never call the parent's setState during this component's render.
  useEffect(() => {
    if (numPages > 0 && pageSizes.filter(Boolean).length === numPages) {
      onPagesMeasured(pageSizes);
    }
  }, [pageSizes, numPages, onPagesMeasured]);

  // Renders px height of a page given its native aspect ratio.
  function renderedHeight(pageIndex: number): number {
    const s = pageSizes[pageIndex];
    if (!s) return RENDER_WIDTH * 1.414; // A4 fallback before measured
    return RENDER_WIDTH * (s.pointH / s.pointW);
  }

  function addFieldOnPage(pageIndex: number, clientX: number, clientY: number, rect: DOMRect) {
    if (!activeRecipientId) return;
    const h = renderedHeight(pageIndex);
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const defW = 180;
    const defH = 56;
    // center the new box on the click, clamped to the page
    const x = Math.min(Math.max(px - defW / 2, 0), RENDER_WIDTH - defW);
    const y = Math.min(Math.max(py - defH / 2, 0), h - defH);
    const newField: EditorField = {
      id: nextId(),
      recipientId: activeRecipientId,
      pageIndex,
      type: "SIGNATURE",
      xFrac: x / RENDER_WIDTH,
      yFrac: y / h,
      wFrac: defW / RENDER_WIDTH,
      hFrac: defH / h,
    };
    onFieldsChange([...fields, newField]);
  }

  function updateField(id: string, patch: Partial<EditorField>) {
    onFieldsChange(fields.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  }

  function removeField(id: string) {
    onFieldsChange(fields.filter((f) => f.id !== id));
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <Document
        file={file}
        onLoadSuccess={onDocumentLoad}
        loading={<p className="text-slate-500">Se încarcă documentul…</p>}
        error={<p className="text-red-600">Documentul nu a putut fi afișat.</p>}
      >
        {Array.from({ length: numPages }, (_, pageIndex) => {
          const h = renderedHeight(pageIndex);
          const pageFields = fields.filter((f) => f.pageIndex === pageIndex);
          return (
            <div
              key={pageIndex}
              className="relative mb-6 shadow"
              style={{ width: RENDER_WIDTH, height: h }}
            >
              <Page
                pageNumber={pageIndex + 1}
                width={RENDER_WIDTH}
                renderTextLayer={false}
                renderAnnotationLayer={false}
                onLoadSuccess={(p) =>
                  onPageLoad(pageIndex, {
                    originalWidth: p.originalWidth,
                    originalHeight: p.originalHeight,
                  })
                }
              />
              {/* Click layer to add a field on this page */}
              <div
                className="absolute inset-0"
                style={{ cursor: activeRecipientId ? "crosshair" : "default" }}
                onClick={(e) => {
                  // ignore clicks that originate on an existing field (they stopPropagation)
                  addFieldOnPage(
                    pageIndex,
                    e.clientX,
                    e.clientY,
                    e.currentTarget.getBoundingClientRect(),
                  );
                }}
              />
              {pageFields.map((f) => {
                const r = recipientById.get(f.recipientId);
                const color = r?.color ?? "#1d4ed8";
                return (
                  <Rnd
                    key={f.id}
                    bounds="parent"
                    size={{ width: f.wFrac * RENDER_WIDTH, height: f.hFrac * h }}
                    position={{ x: f.xFrac * RENDER_WIDTH, y: f.yFrac * h }}
                    onDragStop={(_e, d) =>
                      updateField(f.id, { xFrac: d.x / RENDER_WIDTH, yFrac: d.y / h })
                    }
                    onResizeStop={(_e, _dir, ref, _delta, pos) =>
                      updateField(f.id, {
                        wFrac: ref.offsetWidth / RENDER_WIDTH,
                        hFrac: ref.offsetHeight / h,
                        xFrac: pos.x / RENDER_WIDTH,
                        yFrac: pos.y / h,
                      })
                    }
                    className="group flex items-center justify-center rounded border-2 text-xs font-medium"
                    style={{
                      borderColor: color,
                      backgroundColor: `${color}22`,
                      color,
                    }}
                  >
                    <span className="pointer-events-none select-none px-1 text-center">
                      ✍ {r?.name ?? "Semnatar"}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeField(f.id);
                      }}
                      className="absolute -right-2 -top-2 hidden h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] text-white group-hover:flex"
                      title="Șterge câmpul"
                    >
                      ✕
                    </button>
                  </Rnd>
                );
              })}
            </div>
          );
        })}
      </Document>
    </div>
  );
}
