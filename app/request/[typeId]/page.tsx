"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Shell from "@/components/Shell";
import { supabase } from "@/lib/supabase";
import { Profile } from "@/lib/useProfile";

type DT = { id: string; name: string; description: string | null; requirements: string | null; requires_attachment: boolean };
const inp = "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200";

function Form({ p }: { p: Profile }) {
  const { typeId } = useParams<{ typeId: string }>();
  const router = useRouter();
  const [dt, setDt] = useState<DT | null>(null);
  const [purpose, setPurpose] = useState("");
  const [qty, setQty] = useState(1);
  const [method, setMethod] = useState("Pick-up at CICS Office");
  const [file, setFile] = useState<File | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.from("document_types").select("*").eq("id", typeId).single().then(({ data }) => setDt(data as DT));
  }, [typeId]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!dt) return;
    setErr("");
    if (dt.requires_attachment && !file) return setErr("A supporting file is required.");
    if (file && (!/\.(pdf|jpe?g|png)$/i.test(file.name) || file.size > 2 * 1024 * 1024))
      return setErr("File must be PDF, JPG or PNG and under 2 MB.");
    setBusy(true);
    const { data, error } = await supabase.from("requests")
      .insert({ student_id: p.id, document_type_id: dt.id, purpose, quantity: qty, collection_method: method })
      .select("id").single();
    if (error || !data) { setBusy(false); return setErr(error?.message ?? "Could not submit."); }
    if (file) {
      const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const path = `${p.id}/${data.id}/${safe}`;
      const up = await supabase.storage.from("attachments").upload(path, file);
      if (up.error) { setBusy(false); return setErr("Request saved, but upload failed: " + up.error.message); }
      await supabase.from("request_attachments").insert({ request_id: data.id, storage_path: path, file_name: file.name, mime_type: file.type, size_bytes: file.size });
    }
    router.push(`/requests/${data.id}`);
  }

  if (p.role !== "student") return <p>Only student accounts can submit requests.</p>;
  if (!dt) return <p>Loading...</p>;
  return (
    <div className="max-w-2xl space-y-4">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-widest text-sky-700">Document services</div>
        <h1 className="mt-1 text-3xl font-bold text-night-900">{dt.name}<span className="text-sky-500">.</span></h1>
        <p className="mt-1 text-sm text-slate-500">{dt.description}</p>
      </div>
      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="rounded-xl bg-sky-50 p-3 text-sm text-slate-700">
          <div><span className="text-slate-500">Requirements:</span> {dt.requirements || "None"}</div>
          <div className="mt-1"><span className="text-slate-500">Student:</span> <b>{p.full_name}</b> · {p.student_number ?? "no student number yet"} · {p.program ?? "-"} {p.year_level ? `Year ${p.year_level}` : ""}</div>
        </div>
        <label className="block text-sm font-medium text-night-900">Purpose *
          <input className={inp} value={purpose} onChange={(e) => setPurpose(e.target.value)} required placeholder="e.g. Scholarship application" />
        </label>
        <label className="block text-sm font-medium text-night-900">Quantity
          <input className={inp} type="number" min={1} max={10} value={qty} onChange={(e) => setQty(Number(e.target.value))} />
        </label>
        <label className="block text-sm font-medium text-night-900">Collection method
          <select className={inp} value={method} onChange={(e) => setMethod(e.target.value)}>
            <option>Pick-up at CICS Office</option>
            <option>Authorized representative</option>
          </select>
        </label>
        <label className="block text-sm font-medium text-night-900">Supporting file {dt.requires_attachment ? "*" : "(optional)"} <span className="font-normal text-slate-500">(PDF, JPG or PNG, max 2 MB)</span>
          <input className={inp} type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        {err && <p className="text-sm text-red-700">{err}</p>}
        <button disabled={busy} className="rounded-xl bg-night-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-night-800 disabled:opacity-60">{busy ? "Submitting..." : "Submit request"}</button>
      </form>
    </div>
  );
}

export default function Page() {
  return <Shell>{(p) => <Form p={p} />}</Shell>;
}
