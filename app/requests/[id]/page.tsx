"use client";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Shell from "@/components/Shell";
import Pill from "@/components/Pill";
import { supabase } from "@/lib/supabase";
import { Profile } from "@/lib/useProfile";

type Req = {
  id: string; ref_no: string; status: string; purpose: string; quantity: number; collection_method: string; student_id: string;
  document_types: { name: string } | null;
  profiles: { full_name: string; student_number: string | null; program: string | null } | null;
};
type Hist = { id: number; to_status: string; remarks: string | null; created_at: string; profiles: { full_name: string } | null };
type Cm = { id: number; body: string; is_internal: boolean; created_at: string; profiles: { full_name: string } | null };
type Att = { id: string; file_name: string; storage_path: string };

const NEXT: Record<string, string[]> = {
  Submitted: ["Under Review"],
  Resubmitted: ["Under Review"],
  "Under Review": ["Approved", "For Correction", "Rejected"],
  Approved: ["Processing"],
  Processing: ["Ready for Release"],
  "Ready for Release": ["Completed"],
};
const LABEL: Record<string, string> = {
  "Under Review": "Start review", Approved: "Approve", "For Correction": "Return for correction",
  Rejected: "Reject", Processing: "Start processing", "Ready for Release": "Mark ready for release", Completed: "Record release",
};
const fmt = (t: string) => new Date(t).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
const card = "rounded-2xl border border-slate-200 bg-white p-5";
const inp = "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200";
const label = "text-[11px] font-semibold uppercase tracking-widest text-slate-500";

function Detail({ p }: { p: Profile }) {
  const { id } = useParams<{ id: string }>();
  const [r, setR] = useState<Req | null>(null);
  const [hist, setHist] = useState<Hist[]>([]);
  const [cms, setCms] = useState<Cm[]>([]);
  const [atts, setAtts] = useState<Att[]>([]);
  const [note, setNote] = useState("");
  const [internal, setInternal] = useState(false);
  const [purpose, setPurpose] = useState("");
  const [msg, setMsg] = useState("");
  const staff = p.role !== "student";

  const load = useCallback(async () => {
    const a = await supabase.from("requests")
      .select("*,document_types(name),profiles!requests_student_id_fkey(full_name,student_number,program)")
      .eq("id", id).single();
    if (a.error) { setMsg(a.error.message); return; }
    const req = a.data as unknown as Req;
    setR(req); setPurpose(req.purpose);
    const h = await supabase.from("status_history").select("*,profiles(full_name)").eq("request_id", id).order("created_at", { ascending: false });
    setHist((h.data ?? []) as unknown as Hist[]);
    const c = await supabase.from("request_comments").select("*,profiles(full_name)").eq("request_id", id).order("created_at");
    setCms((c.data ?? []) as unknown as Cm[]);
    const f = await supabase.from("request_attachments").select("*").eq("request_id", id);
    setAtts((f.data ?? []) as Att[]);
  }, [id]);
  useEffect(() => { load(); }, [load]);

  async function change(to: string) {
    setMsg("");
    if ((to === "Rejected" || to === "For Correction") && !note.trim()) return setMsg("A reason is required.");
    const { error } = await supabase.rpc("change_request_status", {
      p_request_id: id, p_to: to, p_remarks: note.trim() || null, p_purpose: to === "Resubmitted" ? purpose : null,
    });
    if (error) return setMsg(error.message);
    setNote(""); load();
  }
  async function addNote() {
    if (!note.trim()) return; const body = note.trim(); setNote("");
    const { error } = await supabase.from("request_comments").insert({ request_id: id, author_id: p.id, body, is_internal: internal });
    if (error) return setMsg(error.message);
    setNote(""); load();
  }
  async function openFile(path: string) {
    const { data, error } = await supabase.storage.from("attachments").createSignedUrl(path, 60);
    if (error || !data) return setMsg(error?.message ?? "Cannot open file");
    window.open(data.signedUrl, "_blank");
  }

  if (!r) return <p>{msg || "Loading..."}</p>;
  const visible = cms.filter((c) => staff || !c.is_internal);
  return (
    <div className="max-w-3xl space-y-5">
      <Link href="/requests" className="text-sm font-medium text-sky-700 hover:underline">&larr; Back to requests</Link>
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-widest text-sky-700">Document request</div>
        <h1 className="mt-1 flex flex-wrap items-center gap-3 text-3xl font-bold text-night-900">
          <span className="font-mono text-2xl">{r.ref_no}</span> <Pill s={r.status} />
        </h1>
      </div>

      <div className={card}>
        <h2 className="text-lg font-semibold text-night-900">{r.document_types?.name}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {staff && (
            <div className="sm:col-span-2">
              <div className={label}>Student</div>
              <div className="mt-1 text-sm text-slate-800">{r.profiles?.full_name} ({r.profiles?.student_number ?? "-"}, {r.profiles?.program ?? "-"})</div>
            </div>
          )}
          <div><div className={label}>Quantity</div><div className="mt-1 text-sm text-slate-800">{r.quantity}</div></div>
          <div><div className={label}>Collection</div><div className="mt-1 text-sm text-slate-800">{r.collection_method}</div></div>
          <div className="sm:col-span-2"><div className={label}>Purpose</div><div className="mt-1 text-sm text-slate-800">{r.purpose}</div></div>
        </div>
        {atts.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {atts.map((a) => (
              <button key={a.id} onClick={() => openFile(a.storage_path)} className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-sm font-medium text-night-900 hover:bg-sky-100">Attachment: {a.file_name}</button>
            ))}
          </div>
        )}
        {visible.length > 0 && (
          <div className="mt-4 space-y-2">
            <div className={label}>Notes</div>
            {visible.map((c) => (
              <div key={c.id} className={`rounded-xl p-3 text-sm ${c.is_internal ? "border-l-4 border-amber-500 bg-amber-50" : "bg-sky-50"}`}>
                <b>{c.profiles?.full_name ?? "CICS Staff"}{c.is_internal ? " (internal)" : ""}:</b> {c.body}
              </div>
            ))}
          </div>
        )}
      </div>

      {!staff && r.status === "For Correction" && (
        <div className={card}>
          <h2 className="mb-2 font-semibold text-night-900">Respond to correction</h2>
          <input className={inp} value={purpose} onChange={(e) => setPurpose(e.target.value)} />
          <button onClick={() => change("Resubmitted")} className="mt-3 rounded-xl bg-night-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-night-800">Resubmit</button>
        </div>
      )}
      {!staff && ["Submitted", "Under Review", "Resubmitted"].includes(r.status) && (
        <button onClick={() => change("Cancelled")} className="rounded-xl bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800">Cancel request</button>
      )}

      {staff && (
        <div className={card}>
          <h2 className="mb-2 font-semibold text-night-900">Faculty actions</h2>
          <textarea className={inp} rows={2} placeholder="Note or reason (required to reject or return)" value={note} onChange={(e) => setNote(e.target.value)} />
          <label className="mt-2 flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={internal} onChange={(e) => setInternal(e.target.checked)} /> Internal note (hidden from student)</label>
          <div className="mt-3 flex flex-wrap gap-2">
            {(NEXT[r.status] ?? []).map((n) => (
              <button key={n} onClick={() => change(n)} className={`rounded-xl px-4 py-2 text-sm font-semibold text-white ${n === "Rejected" ? "bg-red-700 hover:bg-red-800" : "bg-night-900 hover:bg-night-800"}`}>{LABEL[n]}</button>
            ))}
            <button onClick={addNote} className="rounded-xl border border-night-900 px-4 py-2 text-sm font-semibold text-night-900 hover:bg-sky-50">Add note only</button>
          </div>
        </div>
      )}
      {msg && <p className="text-sm text-red-700">{msg}</p>}

      <div className={card}>
        <h2 className="mb-4 font-semibold text-night-900">Timeline</h2>
        {hist.map((h) => (
          <div key={h.id} className="relative mb-4 border-l-2 border-sky-300 pl-4 last:mb-0">
            <span className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full bg-night-900" />
            <div className="text-sm"><b className="text-night-900">{h.to_status}</b>{h.remarks ? <span className="text-slate-700"> &middot; {h.remarks}</span> : null}</div>
            <div className="text-xs text-slate-500">{fmt(h.created_at)} &middot; {h.profiles?.full_name ?? "CICS Staff"}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Page() {
  return <Shell>{(p) => <Detail p={p} />}</Shell>;
}
