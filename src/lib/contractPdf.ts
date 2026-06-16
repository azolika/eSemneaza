// Generates the multi-page CargoTrack contract PDF from a Contract record, using the real
// template text and an embedded Unicode font (Romanian diacritics). Ends with the
// "SEMNĂTURĂ UTILIZATOR" anchor that the app detects and tags for signing.
import fs from "fs";
import path from "path";
import { PDFDocument, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import type { Contract } from "./contracts";
import { CONTRACT_TEMPLATE } from "./contractTemplate";

// Provider (CargoTrack) details — constants for the demo.
const PROVIDER = {
  CompanyName: "CARGO TRACK SOLUTIONS S.R.L.",
  CompanyAddress: "Cluj-Napoca, Str. Fabricii nr. 12, jud. Cluj",
  CompanyTradeRegisterNumber: "J12/1234/2010",
  CompanyVATNumber: "RO12345678",
  CompanyBankAccountNumber: "RO49 BTRL 0000 0000 1234 5678",
  CompanyBankName: "Banca Transilvania",
};

function fillTemplate(c: Contract, signerName: string, signerEmail: string): string {
  const digits = c.number.replace(/\D/g, "");
  const values: Record<string, string> = {
    ...PROVIDER,
    ClientName: c.company,
    ClientAddress: c.address,
    ClientTradeRegisterNumber: `J40/${digits.slice(-4) || "1234"}/2019`,
    ClientVATNumber: `RO${digits || "0000000"}`,
    ClientEmail: signerEmail,
    ClientPhone: "0712 345 678",
    ClientContactPerson: signerName,
    ClientContactPersonPosition: "Administrator",
    ContractNumber: c.number,
    ContractDate: c.date,
    ContractPrice: String(c.price),
    isVatPayer: "+ TVA",
    ContractInvoicingPeriodName: c.period === "Lunar" ? "lunar" : "anual",
    ContractInvoiceDefaultDay: "05",
    ContractPenaltyPercent: "0,5",
  };
  return CONTRACT_TEMPLATE.replace(/\[\$(\w+)\]/g, (_, key) => values[key] ?? `[${key}]`);
}

// Cache the font bytes across calls.
let regularBytes: Buffer | null = null;
let boldBytes: Buffer | null = null;
function fonts() {
  const dir = path.join(process.cwd(), "assets", "fonts");
  regularBytes ??= fs.readFileSync(path.join(dir, "DejaVuSans.ttf"));
  boldBytes ??= fs.readFileSync(path.join(dir, "DejaVuSans-Bold.ttf"));
  return { regularBytes, boldBytes };
}

export interface GeneratedPdf {
  bytes: Uint8Array;
  docName: string;
  pageCount: number;
}

const PAGE_W = 595;
const PAGE_H = 842;
const MARGIN_L = 56;
const MARGIN_R = 56;
const MARGIN_TOP = 800;
const MARGIN_BOTTOM = 56;
const MAX_W = PAGE_W - MARGIN_L - MARGIN_R;

function isAllCaps(s: string): boolean {
  const t = s.trim();
  return t.length > 3 && t === t.toUpperCase() && t !== t.toLowerCase();
}

export async function generateContractPdf(
  c: Contract,
  signerName: string,
  signerEmail: string,
): Promise<GeneratedPdf> {
  const text = fillTemplate(c, signerName, signerEmail).replace(/☐/g, "[ ]");

  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const { regularBytes: reg, boldBytes: bld } = fonts();
  const font = await pdf.embedFont(reg, { subset: true });
  const bold = await pdf.embedFont(bld, { subset: true });
  const color = rgb(0.12, 0.12, 0.12);

  let page = pdf.addPage([PAGE_W, PAGE_H]);
  let y = MARGIN_TOP;

  const newPage = () => {
    page = pdf.addPage([PAGE_W, PAGE_H]);
    y = MARGIN_TOP;
  };

  // Wrap a string into lines that fit MAX_W at the given font/size.
  const wrap = (s: string, f: typeof font, size: number): string[] => {
    const words = s.split(/\s+/);
    const lines: string[] = [];
    let line = "";
    for (const w of words) {
      const candidate = line ? `${line} ${w}` : w;
      if (f.widthOfTextAtSize(candidate, size) > MAX_W && line) {
        lines.push(line);
        line = w;
      } else {
        line = candidate;
      }
    }
    if (line) lines.push(line);
    return lines;
  };

  const drawParagraph = (
    raw: string,
    opts: { f: typeof font; size: number; gapBefore: number; gapAfter: number; center?: boolean },
  ) => {
    const lineH = opts.size * 1.32;
    y -= opts.gapBefore;
    for (const ln of wrap(raw, opts.f, opts.size)) {
      if (y - lineH < MARGIN_BOTTOM) newPage();
      const w = opts.f.widthOfTextAtSize(ln, opts.size);
      const x = opts.center ? MARGIN_L + (MAX_W - w) / 2 : MARGIN_L;
      page.drawText(ln, { x, y: y - opts.size, size: opts.size, font: opts.f, color });
      y -= lineH;
    }
    y -= opts.gapAfter;
  };

  for (const para of text.split("\n")) {
    const line = para.trim();
    if (!line) {
      y -= 6; // blank line gap
      continue;
    }
    if (/^ART\.\s/.test(line)) {
      drawParagraph(line, { f: bold, size: 11, gapBefore: 10, gapAfter: 4 });
    } else if (isAllCaps(line)) {
      drawParagraph(line, { f: bold, size: 12, gapBefore: 6, gapAfter: 4, center: true });
    } else {
      drawParagraph(line, { f: font, size: 9.5, gapBefore: 0, gapAfter: 3 });
    }
  }

  const pageCount = pdf.getPageCount();
  const bytes = await pdf.save();
  return { bytes, docName: `Contract_${c.number}.pdf`, pageCount };
}
