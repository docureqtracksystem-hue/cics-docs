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
  const card = "bg-white rounded-xl border p-4";
  return (
    <div className="space-y-4">
      <Link href="/requests" className="text-sm text-red-900 underline">← Back</Link>
      <h1 className="text-xl font-bold">{r.ref_no} <Pill s={r.status} /></h1>
      <div className={card}>
        <h2 className="font-semibold">{r.document_types?.name}</h2>
        {staff && <p className="text-sm">Student: {r.profiles?.full_name} ({r.profiles?.student_number ?? "-"}, {r.profiles?.program ?? "-"})</p>}
        <p className="text-sm text-gray-600">Qty {r.quantity} · {r.collection_method}<br />Purpose: {r.purpose}</p>
        {atts.map((a) => <button key={a.id} onClick={() => openFile(a.storage_path)} className="block text-sm text-red-900 underline mt-1">📎 {a.file_name}</button>)}
        {visible.map((c) => (
          <div key={c.id} className={`mt-2 p-2 rounded text-sm ${c.is_internal ? "border-l-4 border-amber-500 bg-amber-50" : "bg-red-50"}`}>
            <b>{c.profiles?.full_name ?? "CICS Staff"}{c.is_internal ? " (internal)" : ""}:</b> {c.body}
          </div>
        ))}
      </div>

      {!staff && r.status === "For Correction" && (
        <div className={card}>
          <h2 className="font-semibold mb-2">Respond to correction</h2>
          <input className="w-full border rounded-lg p-2 bg-white" value={purpose} onChange={(e) => setPurpose(e.target.value)} />
          <button onClick={() => change("Resubmitted")} className="mt-2 bg-red-900 text-white rounded-lg px-4 py-2">Resubmit</button>
        </div>
      )}
      {!staff && ["Submitted", "Under Review", "Resubmitted"].includes(r.status) && (
        <button onClick={() => change("Cancelled")} className="bg-red-700 text-white rounded-lg px-4 py-2">Cancel request</button>
      )}

      {staff && (
        <div className={card}>
          <h2 className="font-semibold mb-2">Faculty actions</h2>
          <textarea className="w-full border rounded-lg p-2 bg-white" rows={2} placeholder="Note or reason (required to reject or return)" value={note} onChange={(e) => setNote(e.target.value)} />
          <label className="text-sm flex items-center gap-2 mt-1"><input type="checkbox" checked={internal} onChange={(e) => setInternal(e.target.checked)} /> Internal note (hidden from student)</label>
          <div className="flex flex-wrap gap-2 mt-2">
            {(NEXT[r.status] ?? []).map((n) => (
              <button key={n} onClick={() => change(n)} className={`rounded-lg px-3 py-1 text-white ${n === "Rejected" ? "bg-red-700" : "bg-red-900"}`}>{LABEL[n]}</button>
            ))}
            <button onClick={addNote} className="rounded-lg px-3 py-1 border border-red-900 text-red-900">Add note only</button>
          </div>
        </div>
      )}
      {msg && <p className="text-sm text-red-700">{msg}</p>}

      <div className={card}>
        <h2 className="font-semibold mb-2">Timeline</h2>
        {hist.map((h) => (
          <div key={h.id} className="border-l-2 border-red-900 pl-3 mb-3">
            <b>{h.to_status}</b>{h.remarks ? ` · ${h.remarks}` : ""}
            <div className="text-xs text-gray-500">{fmt(h.created_at)} · {h.profiles?.full_name ?? "CICS Staff"}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Page() {
  return <Shell>{(p) => <Detail p={p} />}</Shell>;
}


