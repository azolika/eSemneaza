// Standalone check: can pdfjs legacy read text in Node, and does diacritic-insensitive
// anchor matching find "SEMNĂTURĂ UTILIZATOR"? Run: node scripts/test-pdfjs.mjs
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import path from "path";
import { pathToFileURL } from "url";

function normalize(s) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/\s+/g, " ").trim();
}

// 1) Build a valid PDF with the anchor text.
const doc = await PDFDocument.create();
const page = doc.addPage([595, 842]);
const font = await doc.embedFont(StandardFonts.Helvetica);
page.drawText("Contract de prestari servicii", { x: 72, y: 780, size: 14, font });
page.drawText("SEMNATURA UTILIZATOR", { x: 72, y: 120, size: 12, font, color: rgb(0, 0, 0) });
const bytes = await doc.save();
console.log("built PDF bytes:", bytes.length);

// 2) Read it back with pdfjs legacy.
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
const workerPath = path.join(process.cwd(), "node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs");
pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(workerPath).href;
console.log("workerSrc:", pdfjs.GlobalWorkerOptions.workerSrc);
const loaded = await pdfjs.getDocument({ data: bytes.slice(), useSystemFonts: true, isEvalSupported: false, disableFontFace: true }).promise;
console.log("pdfjs numPages:", loaded.numPages);

const target = normalize("SEMNĂTURĂ UTILIZATOR");
let found = null;
for (let p = 1; p <= loaded.numPages; p++) {
  const pg = await loaded.getPage(p);
  const content = await pg.getTextContent();
  for (const it of content.items) {
    if (normalize(it.str).includes(target)) {
      found = { page: p, x: it.transform[4], y: it.transform[5], str: it.str };
    }
  }
}
console.log("anchor match:", found);
await loaded.destroy();
console.log(found ? "OK ✅ pdfjs works in node and anchor found" : "NOT FOUND ❌");
