export const STATUSES = ["Submitted","Under Review","For Correction","Resubmitted","Approved","Rejected","Processing","Ready for Release","Completed","Cancelled"];
const c: Record<string, string> = {
  Submitted: "bg-sky-100 text-sky-800",
  "Under Review": "bg-sky-100 text-sky-800",
  Resubmitted: "bg-sky-100 text-sky-800",
  Processing: "bg-blue-100 text-blue-800",
  Approved: "bg-emerald-100 text-emerald-800",
  "Ready for Release": "bg-emerald-100 text-emerald-800",
  Completed: "bg-slate-200 text-slate-700",
  "For Correction": "bg-amber-100 text-amber-800",
  Rejected: "bg-red-100 text-red-800",
  Cancelled: "bg-red-100 text-red-800",
};
export default function Pill({ s }: { s: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${c[s] ?? "bg-slate-100 text-slate-700"}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {s}
    </span>
  );
}
