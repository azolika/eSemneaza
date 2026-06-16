// Status badge with Romanian labels for the demo UI.
const LABELS: Record<string, string> = {
  IN_PROGRESS: "În curs",
  COMPLETED: "Finalizat",
  CANCELED: "Anulat",
  DECLINED: "Refuzat",
};

const STYLES: Record<string, string> = {
  IN_PROGRESS: "bg-amber-100 text-amber-800",
  COMPLETED: "bg-green-100 text-green-800",
  CANCELED: "bg-slate-200 text-slate-700",
  DECLINED: "bg-red-100 text-red-800",
};

export default function StatusBadge({ status }: { status: string }) {
  const cls = STYLES[status] ?? "bg-slate-100 text-slate-700";
  const label = LABELS[status] ?? status;
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>
      {label}
    </span>
  );
}
