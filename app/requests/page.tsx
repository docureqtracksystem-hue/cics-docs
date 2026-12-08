"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Shell from "@/components/Shell";
import Pill, { STATUSES } from "@/components/Pill";
import { supabase } from "@/lib/supabase";
import { Profile } from "@/lib/useProfile";

type Row = {
  id: string; ref_no: string; status: string; updated_at: string;
  document_types: { name: string } | null;
  profiles: { full_name: string; student_number: string | null } | null;
};

const TABS: [string, string[] | null][] = [
  ["All requests", null],
  ["In progress", ["Submitted", "Under Review", "For Correction", "Resubmitted", "Approved", "Processing"]],
  ["Ready", ["Ready for Release"]],
  ["Completed", ["Completed"]],
  ["Closed", ["Rejected", "Cancelled"]],
];

const fmt = (d: string) => new Date(d).toLocaleDateString("en-PH", { month: "short", day: "2-digit", year: "numeric" });

function List({ p }: { p: Profile }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");
  const [f, setF] = useState("");
  const [tab, setTab] = useState(0);
  const staff = p.role !== "student";
  useEffect(() => {
    supabase.from("requests")
      .select("id,ref_no,status,updated_at,document_types(name),profiles!requests_student_id_fkey(full_name,student_number)")
      .order("updated_at", { ascending: false })
      .then(({ data }) => setRows((data ?? []) as unknown as Row[]));
  }, []);
  const inTab = (r: Row, i: number) => !TABS[i][1] || TABS[i][1]!.includes(r.status);
  const shown = rows.filter((r) =>
    inTab(r, tab) &&
    (!f || r.status === f) &&
    `${r.ref_no} ${r.document_types?.name} ${r.profiles?.full_name} ${r.profiles?.student_number}`.toLowerCase().includes(q.toLowerCase())
  );
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-widest text-sky-700">Document services</div>
          <h1 className="mt-1 text-3xl font-bold text-night-900">{staff ? "Request queue" : "My requests"}<span className="text-sky-500">.</span></h1>
          <p className="mt-1 text-sm text-slate-500">{staff ? "Review and process document requests from students." : "Follow your requests from submission through release."}</p>
        </div>
        {!staff && (
          <Link href="/catalog" className="rounded-xl bg-night-900 px-5 py-3 text-sm font-semibold text-white hover:bg-night-800">New document request</Link>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
          <div className="flex flex-wrap gap-1">
            {TABS.map(([name], i) => (
              <button key={name} onClick={() => setTab(i)} className={`rounded-lg px-3 py-2 text-sm font-medium ${tab === i ? "bg-sky-100 text-night-900" : "text-slate-600 hover:bg-slate-50"}`}>
                {name} <span className="text-xs text-slate-400">{rows.filter((r) => inTab(r, i)).length}</span>
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            {staff && (
              <select className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" value={f} onChange={(e) => setF(e.target.value)}>
                <option value="">All statuses</option>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            )}
            <input className="w-56 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200" placeholder="Search by document or ID" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-sky-50 text-left text-[11px] uppercase tracking-widest text-slate-500">
                <th className="px-5 py-3 font-semibold">Document</th>
                {staff && <th className="px-3 py-3 font-semibold">Student</th>}
                <th className="px-3 py-3 font-semibold">Updated</th>
                <th className="px-3 py-3 font-semibold">Status</th>
                <th className="px-3 py-3 font-semibold">Reference</th>
                <th className="px-3 py-3" />
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id} className="border-t border-slate-100 hover:bg-sky-50/60">
                  <td className="px-5 py-3">
                    <Link href={`/requests/${r.id}`} className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-night-900">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="M9 13h6M9 17h6" /></svg>
                      </span>
                      <span className="font-semibold text-night-900">{r.document_types?.name}</span>
                    </Link>
                  </td>
                  {staff && <td className="px-3 py-3 text-slate-700">{r.profiles?.full_name}</td>}
                  <td className="px-3 py-3 text-slate-600">{fmt(r.updated_at)}</td>
                  <td className="px-3 py-3"><Pill s={r.status} /></td>
                  <td className="px-3 py-3 font-mono text-xs text-slate-500">{r.ref_no}</td>
                  <td className="px-3 py-3 text-right"><Link href={`/requests/${r.id}`} className="text-slate-400 hover:text-night-900">&rarr;</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && <p className="p-6 text-sm text-slate-500">No matching requests.</p>}
        </div>
        <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">Showing {shown.length} of {rows.length} requests</div>
      </div>
    </div>
  );
}

export default function Page() {
  return <Shell>{(p) => <List p={p} />}</Shell>;
}
