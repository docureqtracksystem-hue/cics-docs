export const STATUSES = ["Submitted","Under Review","For Correction","Resubmitted","Approved","Rejected","Processing","Ready for Release","Completed","Cancelled"];
const c: Record<string, string> = {
  Completed: "bg-green-100 text-green-800",
  "Ready for Release": "bg-green-100 text-green-800",
  Approved: "bg-green-100 text-green-800",
  Rejected: "bg-red-100 text-red-800",
  Cancelled: "bg-red-100 text-red-800",
  "For Correction": "bg-amber-100 text-amber-800",
};
export default function Pill({ s }: { s: string }) {
  return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${c[s] ?? "bg-red-50 text-red-900"}`}>{s}</span>;
}
