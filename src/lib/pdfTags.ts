// Server-side: locate an anchor label (e.g. "SEMNĂTURĂ UTILIZATOR") in a PDF's text and stamp
// an invisible eSemneaza text-tag (e.g. {{s:1}}r) at that spot, so eSemneaza auto-generates the
// signature field there. This avoids the (undocumented) coordinate system entirely.

import path from "path";
import { pathToFileURL } from "url";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

// Strip diacritics + uppercase + collapse whitespace, for resilient matching of "SEMNĂTURĂ".
function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/\s+/g, " ")
    .trim();
}

export interface AnchorHit {
  page: number; // 1-based page number
  x: number; // PDF points, bottom-left origin (baseline of the matched text)
  y: number;
}

export interface InjectResult {
  bytes: Uint8Array;
  hits: AnchorHit[];
  found: boolean;
}

// Finds every occurrence of `anchor` in the PDF text and returns baseline positions.
async function findAnchors(data: Uint8Array, anchor: string): Promise<AnchorHit[]> {
  // Load pdfjs legacy ESM build. In Node it still needs a workerSrc; point it at the
  // bundled legacy worker file (it runs in-process as a fake worker).
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const workerPath = path.join(
    process.cwd(),
    "node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs",
  );
  pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(workerPath).href;

  const target = normalize(anchor);
  const hits: AnchorHit[] = [];

  const doc = await pdfjs.getDocument({
    data,
    useSystemFonts: true,
    isEvalSupported: false,
    disableFontFace: true,
  }).promise;

  for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
    const page = await doc.getPage(pageNum);
    const content = await page.getTextContent();
    const items = content.items as Array<{
      str: string;
      transform: number[];
      width: number;
      height: number;
    }>;

    // Build a normalized concatenation of the page text, tracking which item each char came from.
    let full = "";
    const owner: number[] = [];
    items.forEach((it, idx) => {
      const piece = normalize(it.str);
      if (!piece) return;
      const withSpace = (full ? " " : "") + piece;
      for (let k = 0; k < withSpace.length; k++) owner.push(idx);
      full += withSpace;
    });

    let from = 0;
    for (;;) {
      const at = full.indexOf(target, from);
      if (at === -1) break;
      const itemIdx = owner[at] ?? 0;
      const t = items[itemIdx].transform; // [a,b,c,d,e,f] -> e=x, f=y baseline
      hits.push({ page: pageNum, x: t[4], y: t[5] });
      from = at + target.length;
    }
  }

  await doc.destroy();
  return hits;
}

// Draws the (invisible white) tag at each anchor hit and returns the modified PDF bytes.
export async function injectSignatureTag(
  input: Uint8Array,
  anchorText: string,
  tag = "{{s:1}}r",
  // place the tag this many points below the anchor baseline (signature sits under the label)
  yOffset = 30,
): Promise<InjectResult> {
  // findAnchors consumes the buffer, so give each consumer its own copy.
  const hits = await findAnchors(input.slice(), anchorText);

  const pdf = await PDFDocument.load(input.slice());
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const pages = pdf.getPages();

  for (const hit of hits) {
    const page = pages[hit.page - 1];
    if (!page) continue;
    const y = Math.max(hit.y - yOffset, 16);
    page.drawText(tag, {
      x: hit.x,
      y,
      size: 11,
      font,
      color: rgb(1, 1, 1), // white = invisible to the reader, still real text for extractTags
    });
  }

  const bytes = await pdf.save();
  return { bytes, hits, found: hits.length > 0 };
}

export interface TagSpec {
  anchor: string;
  tag: string; // e.g. "{{s:1}}r"
  yOffset?: number;
}

export interface TagResult {
  anchor: string;
  tag: string;
  found: boolean;
  pages: number[];
}

// Injects several tags at several anchors in one pass (e.g. client {{s:1}} + provider {{s:2}}).
export async function injectTags(
  input: Uint8Array,
  specs: TagSpec[],
): Promise<{ bytes: Uint8Array; results: TagResult[] }> {
  const pdf = await PDFDocument.load(input.slice());
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const pages = pdf.getPages();
  const results: TagResult[] = [];

  for (const spec of specs) {
    const hits = await findAnchors(input.slice(), spec.anchor);
    for (const hit of hits) {
      const page = pages[hit.page - 1];
      if (!page) continue;
      const y = Math.max(hit.y - (spec.yOffset ?? 30), 16);
      page.drawText(spec.tag, { x: hit.x, y, size: 11, font, color: rgb(1, 1, 1) });
    }
    results.push({
      anchor: spec.anchor,
      tag: spec.tag,
      found: hits.length > 0,
      pages: hits.map((h) => h.page),
    });
  }

  const bytes = await pdf.save();
  return { bytes, results };
}
