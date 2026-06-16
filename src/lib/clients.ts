// Mock client (company) records, simulating the CTS Admin "Clients" list.
// In the real app these come from the CTS database. For the POC, contact email/phone are all
// routed to the tester (see DEFAULT_SIGNER_* in contracts.ts).

// Client (interactive signer) contact defaults — in production from the saved client record.
// For the POC, the client signer is the tester's gmail, while the CargoTrack provider auto-signer
// is the API key account (see PROVIDER_SIGNER_EMAIL in the send route).
// (Defined here to avoid a circular import with contracts.ts, which re-exports these.)
export const DEFAULT_SIGNER_EMAIL = "azolika79@gmail.com";
export const DEFAULT_SIGNER_PHONE = "+40768741963"; // international format for the SMS OTP

export interface Client {
  id: string;
  name: string;
  accountNo: string; // e.g. "CTS 16391"
  address: string;
  contactPerson: string;
  contactPosition: string;
  email: string;
  phone: string;
}

const RAW: Omit<Client, "email" | "phone">[] = [
  { id: "16391", name: "BORS TRANSPORTE SRL", accountNo: "CTS 16391", address: "Oradea, Calea Borșului 22", contactPerson: "Bors Adrian", contactPosition: "Administrator" },
  { id: "15044", name: "TRANS EXPRES LOGISTIC SRL", accountNo: "CTS 15044", address: "Oradea, Calea Aradului 88", contactPerson: "Pop Mihai", contactPosition: "Administrator" },
  { id: "14982", name: "EURO CARGO TRANSPORT SRL", accountNo: "CTS 14982", address: "Arad, Str. Industriilor 4", contactPerson: "Ardelean Ioan", contactPosition: "Director" },
  { id: "14771", name: "DELTA SPED SERVICII SRL", accountNo: "CTS 14771", address: "Timișoara, Bd. Take Ionescu 31", contactPerson: "Marin Elena", contactPosition: "Administrator" },
  { id: "14550", name: "WEST TRANS COMPANY SRL", accountNo: "CTS 14550", address: "Sibiu, Str. Lungă 22", contactPerson: "Stoica Radu", contactPosition: "Administrator" },
  { id: "14233", name: "RO LOGISTIC GROUP SRL", accountNo: "CTS 14233", address: "Brașov, Str. Zizinului 110", contactPerson: "Dumitru Vlad", contactPosition: "Director General" },
  { id: "13980", name: "TRANSILVANIA FREIGHT SRL", accountNo: "CTS 13980", address: "Cluj-Napoca, Str. Memorandumului 28", contactPerson: "Kovacs Andrei", contactPosition: "Administrator" },
  { id: "13712", name: "DANUBIUS CARGO SRL", accountNo: "CTS 13712", address: "Galați, Str. Domnească 54", contactPerson: "Ene Cristian", contactPosition: "Administrator" },
  { id: "13560", name: "PONTUS LOGISTICS SRL", accountNo: "CTS 13560", address: "Constanța, Bd. Mamaia 124", contactPerson: "Iordache Ana", contactPosition: "Director" },
];

export const CLIENTS: Client[] = RAW.map((c) => ({
  ...c,
  email: DEFAULT_SIGNER_EMAIL,
  phone: DEFAULT_SIGNER_PHONE,
}));

export function getClient(id: string): Client | undefined {
  return CLIENTS.find((c) => c.id === id);
}
