"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Shell from "@/components/Shell";
import { STATUSES } from "@/components/Pill";
import { supabase } from "@/lib/supabase";
import { Profile } from "@/lib/useProfile";

type N = { id: number; message: string; is_read: boolean; created_at: string; request_id: string | null };
const ACTIVE = ["Submitted", "Under Review", "For Correction", "Resubmitted", "Approved", "Processing"];

function Dash({ p }: { p: Profile }) {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState<N[]>([]);
  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("requests").select("status");
      const c: Record<string, number> = {};
      (data ?? []).forEach((r: { status: string }) => { c[r.status] = (c[r.status] ?? 0) + 1; });
      setCounts(c);
      const n = await supabase.from("notifications").select("*").eq("user_id", p.id).order("created_at", { ascending: false }).limit(8);
      setNotes((n.data ?? []) as N[]);
    })();
  }, [p.id]);
  async function readAll() {
    await supabase.from("notifications").update({ is_read: true }).eq("user_id", p.id);
    setNotes(notes.map((n) => ({ ...n, is_read: true })));
  }
  const student = p.role === "student";
  const active = ACTIVE.reduce((a, s) => a + (counts[s] ?? 0), 0);
  const ready = counts["Ready for Release"] ?? 0;
  const released = counts["Completed"] ?? 0;
  return (
    <div className="space-y-8">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-widest text-sky-700">Student services</div>
        <h1 className="mt-1 text-3xl font-bold text-night-900">Welcome, {p.full_name}<span className="text-sky-500">.</span></h1>
        <p className="mt-1 text-sm text-slate-500">{student ? "Follow your document requests from submission through release." : "Overview of all document requests."}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-night-900 p-5 text-white">
          <div className="text-sm text-sky-200">Active requests</div>
          <div className="mt-3 text-4xl font-bold">{active}</div>
          <div className="mt-1 text-xs text-sky-200/70">{student ? "Being handled by the CICS office" : "Waiting for action or in progress"}</div>
        </div>
        <Link href="/requests" className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-sky-300">
          <div className="text-sm text-slate-500">Ready for pickup</div>
          <div className="mt-3 text-4xl font-bold text-night-900">{ready}</div>
          <div className="mt-1 text-xs text-slate-500">{ready > 0 ? "Ready now, tap to view" : "Nothing waiting right now"}</div>
        </Link>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-sm text-slate-500">Documents released</div>
          <div className="mt-3 text-4xl font-bold text-night-900">{released}</div>
          <div className="mt-1 text-xs text-slate-500">Completed requests</div>
        </div>
      </div>

      {student && ready > 0 && (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <div>
            <div className="font-semibold text-night-900">You have a document ready</div>
            <div className="text-sm text-slate-600">Claim it at the CICS office. The pickup note is on your request.</div>
          </div>
          <Link href="/requests" className="shrink-0 text-sm font-semibold text-night-900 underline">View details &rarr;</Link>
        </div>
      )}

      <div>
        <div className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">All statuses</div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {STATUSES.map((s) => (
            <div key={s} className="rounded-xl border border-slate-200 bg-white p-3 text-center">
              <div className="text-xl font-bold text-night-900">{counts[s] ?? 0}</div>
              <div className="text-xs text-slate-500">{s}</div>
            </div>
          ))}
        </div>
      </div>

      {student && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-semibold text-night-900">Notifications</h2>
            <button onClick={readAll} className="text-sm text-sky-700 underline">Mark all read</button>
          </div>
          {notes.length === 0 && <p className="text-sm text-slate-500">No notifications yet.</p>}
          {notes.map((n) => (
            <Link key={n.id} href={n.request_id ? `/requests/${n.request_id}` : "#"} className={`block border-b border-slate-100 py-2 text-sm ${n.is_read ? "text-slate-500" : "font-semibold text-night-900"}`}>
              {n.message}
              <div className="text-xs font-normal text-slate-400">{new Date(n.created_at).toLocaleString("en-PH")}</div>
            </Link>
          ))}
        </div>
      )}

      <Link href={student ? "/catalog" : "/requests"} className="inline-block rounded-xl bg-night-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-night-800">
        {student ? "Request a document" : "Open request queue"}
      </Link>
    </div>
  );
}

export default function Page() {
  return <Shell>{(p) => <Dash p={p} />}</Shell>;
}
