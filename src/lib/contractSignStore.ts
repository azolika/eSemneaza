// In-memory link between a mock contract and the eSemneaza sign request created for it.
// POC-only: not persisted, resets on server restart.
// Backed by globalThis so the Map is shared across separate route handlers in Next.js dev.

export interface ContractSignLink {
  contractId: string;
  requestId: string;
  docName: string;
  signerName: string;
  signerEmail: string;
  sentAt: string;
}

const g = globalThis as unknown as { __ctsSignLinks?: Map<string, ContractSignLink> };
const links: Map<string, ContractSignLink> = (g.__ctsSignLinks ??= new Map());

export function setLink(link: ContractSignLink): void {
  links.set(link.contractId, link);
}

export function getLink(contractId: string): ContractSignLink | undefined {
  return links.get(contractId);
}

export function allLinks(): ContractSignLink[] {
  return [...links.values()];
}
