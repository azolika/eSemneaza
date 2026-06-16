import { NextRequest } from "next/server";
import { handle } from "@/lib/apiResponse";
import { getContract } from "@/lib/contracts";
import { generateContractPdf } from "@/lib/contractPdf";
import { injectTags, type TagSpec } from "@/lib/pdfTags";
import { createRequest, signRequest, uploadFile } from "@/lib/esemneaza";
import { setLink } from "@/lib/contractSignStore";

export const runtime = "nodejs";

const CLIENT_ANCHOR = "SEMNĂTURĂ UTILIZATOR"; // {{s:1}} — the client/user signature
// Unique to the signature block (clauses say "vânzătorul/prestatorul", not followed by the
// company name), so {{s:2}} lands once at the provider signature, not in every clause.
const PROVIDER_ANCHOR = "Vânzător/prestator CARGO TRACK";

// The provider signs programmatically via /requests/{id}/sign, which signs for the API key's
// own account. This email MUST equal the eSemneaza account that owns ESEMNEAZA_API_KEY, and that
// account must have a default signature configured in the dashboard.
const PROVIDER_SIGNER_EMAIL =
  process.env.PROVIDER_SIGNER_EMAIL || "zoltan.aranyi@cargotrack.ro";
const PROVIDER_NAME = "CARGO TRACK SOLUTIONS SRL";

// POST /api/contracts/send — generate the contract PDF, stamp the signature tag(s), upload it and
// create the eSemneaza sign request. With autoSign, also adds the provider as 2nd signer and
// applies the CargoTrack signature automatically.
export async function POST(req: NextRequest) {
  return handle(async () => {
    const { contractId, signerName, signerEmail, otp, signerPhone, autoSign } =
      (await req.json()) as {
        contractId: string;
        signerName: string;
        signerEmail: string;
        otp?: boolean;
        signerPhone?: string;
        autoSign?: boolean; // CargoTrack provider auto-signature
      };

    const contract = getContract(contractId);
    if (!contract) throw new Error(`Contract negăsit: ${contractId}`);
    if (!signerName?.trim() || !signerEmail?.trim()) {
      throw new Error("Nume și email semnatar obligatorii");
    }

    const { bytes, docName, pageCount } = await generateContractPdf(
      contract,
      signerName.trim(),
      signerEmail.trim(),
    );

    const specs: TagSpec[] = [{ anchor: CLIENT_ANCHOR, tag: "{{s:1}}r" }];
    if (autoSign) specs.push({ anchor: PROVIDER_ANCHOR, tag: "{{s:2}}r" });
    const injected = await injectTags(bytes, specs);
    const clientResult = injected.results[0];
    const providerResult = autoSign ? injected.results[1] : null;

    // Dry run: verify PDF generation + tagging without uploading or emailing anyone.
    if (req.nextUrl.searchParams.get("dryRun") === "1") {
      const { writeFileSync, mkdirSync } = await import("fs");
      const { join } = await import("path");
      const dir = join(process.cwd(), "sample");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "generated-preview.pdf"), injected.bytes);
      return {
        dryRun: true,
        docName,
        pageCount,
        clientAnchorFound: clientResult.found,
        providerAnchorFound: providerResult?.found ?? null,
        results: injected.results,
        previewPath: "sample/generated-preview.pdf",
      };
    }

    const blob = new Blob([injected.bytes as unknown as BlobPart], { type: "application/pdf" });
    const uploaded = await uploadFile(blob, docName);

    const recipients = [
      {
        type: "EMAIL" as const,
        name: signerName.trim(),
        email: signerEmail.trim(),
        fields: [],
        // Optional SMS OTP two-factor authentication for higher evidentiary value.
        ...(otp
          ? {
              options: ["otp_verification"],
              ...(signerPhone?.trim() ? { otpMobileNumber: signerPhone.trim() } : {}),
            }
          : {}),
      },
    ];
    if (autoSign) {
      recipients.push({
        type: "EMAIL" as const,
        name: PROVIDER_NAME,
        email: PROVIDER_SIGNER_EMAIL,
        fields: [],
      });
    }

    const created = await createRequest({
      fileName: uploaded.fileName,
      extractTags: true,
      signInOrder: false, // provider can be signed immediately, independent of the client
      emailSubject: `Contract spre semnare — ${contract.number}`,
      emailMessage: `Vă rugăm să semnați contractul ${contract.number} pentru ${contract.company}.`,
      recipients,
    });

    // Auto-apply the provider (CargoTrack) signature.
    let providerAutoSign: { attempted: boolean; ok: boolean; message: string } = {
      attempted: false,
      ok: false,
      message: "",
    };
    if (autoSign) {
      try {
        await signRequest(created.id);
        providerAutoSign = { attempted: true, ok: true, message: "Semnătură CargoTrack aplicată." };
      } catch (e) {
        providerAutoSign = {
          attempted: true,
          ok: false,
          message: e instanceof Error ? e.message : "Auto-semnare eșuată",
        };
      }
    }

    setLink({
      contractId,
      requestId: created.id,
      docName,
      signerName: signerName.trim(),
      signerEmail: signerEmail.trim(),
      sentAt: new Date().toISOString(),
    });

    return {
      requestId: created.id,
      anchorFound: clientResult.found,
      providerAnchorFound: providerResult?.found ?? null,
      providerAutoSign,
      signUrl: created.recipients[0]?.signUrl ?? null,
    };
  });
}
