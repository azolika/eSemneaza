// Contracts belong to clients. Backed by a globalThis store so created contracts persist across
// route handlers in Next.js dev. Seeded with one contract per client to match the current app.
import { CLIENTS } from "./clients";

// Re-exported for backward compatibility; defined in clients.ts to avoid a circular import.
export { DEFAULT_SIGNER_EMAIL, DEFAULT_SIGNER_PHONE } from "./clients";

export interface Contract {
  id: string;
  clientId: string;
  company: string; // denormalized client name (used by the PDF generator)
  address: string; // denormalized client address
  number: string;
  date: string;
  title: string; // template/sablon label, e.g. "Formular A1"
  firma: string; // provider company on the contract
  pkg: string; // pachet
  period: "Lunar" | "Anual";
  price: number;
  currency: string;
  qty: number;
  active: boolean;
}

interface Store {
  contracts: Map<string, Contract>;
  seq: number;
}

const g = globalThis as unknown as { __ctsContractStore?: Store };

function seed(): Store {
  const contracts = new Map<string, Contract>();
  let seq = 0;
  for (const cl of CLIENTS) {
    seq += 1;
    const id = `${cl.id}-1`;
    contracts.set(id, {
      id,
      clientId: cl.id,
      company: cl.name,
      address: cl.address,
      number: `FRME-${cl.id}`,
      date: "2026-01-20",
      title: "Formular A1",
      firma: "CARGO TRACK SOLUTIONS SRL",
      pkg: "Formular A1",
      period: "Lunar",
      price: 550,
      currency: "EUR",
      qty: 1,
      active: true,
    });
  }
  return { contracts, seq };
}

function store(): Store {
  return (g.__ctsContractStore ??= seed());
}

export function getContract(id: string): Contract | undefined {
  return store().contracts.get(id);
}

export function listByClient(clientId: string): Contract[] {
  return [...store().contracts.values()].filter((c) => c.clientId === clientId);
}

export function listAll(): Contract[] {
  return [...store().contracts.values()];
}

export interface NewContractInput {
  clientId: string;
  firma: string;
  title: string; // sablon label
  pkg: string;
  period?: "Lunar" | "Anual";
  price?: number;
  currency?: string;
  active?: boolean;
}

export function addContract(input: NewContractInput): Contract {
  const s = store();
  const cl = CLIENTS.find((c) => c.id === input.clientId);
  s.seq += 1;
  const id = `${input.clientId}-${s.seq}`;
  const contract: Contract = {
    id,
    clientId: input.clientId,
    company: cl?.name ?? "Client",
    address: cl?.address ?? "",
    number: `FRME-${input.clientId}-${s.seq}`,
    date: new Date().toISOString().slice(0, 10),
    title: input.title || input.pkg || "Contract",
    firma: input.firma || "CARGO TRACK SOLUTIONS SRL",
    pkg: input.pkg || input.title || "Servicii",
    period: input.period ?? "Lunar",
    price: input.price ?? 550,
    currency: input.currency ?? "EUR",
    qty: 1,
    active: input.active ?? true,
  };
  s.contracts.set(id, contract);
  return contract;
}
