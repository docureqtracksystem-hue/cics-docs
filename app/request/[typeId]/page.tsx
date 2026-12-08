"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Shell from "@/components/Shell";
import { supabase } from "@/lib/supabase";
import { Profile } from "@/lib/useProfile";

type DT = { id: string; name: string; description: string | null; requirements: string | null; requires_attachment: boolean };
const inp = "w-full border rounded-lg p-2 bg-white";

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
    <form onSubmit={submit} className="bg-white rounded-xl border p-5 space-y-3 max-w-xl">
      <h1 className="text-xl font-bold">Request: {dt.name}</h1>
      <p className="text-sm text-gray-600">{dt.description} Requirements: {dt.requirements || "None"}</p>
      <p className="text-sm">Student: <b>{p.full_name}</b> · {p.student_number ?? "no student number yet"} · {p.program ?? "-"} {p.year_level ? `Year ${p.year_level}` : ""}</p>
      <label className="block text-sm">Purpose *<input className={inp} value={purpose} onChange={(e) => setPurpose(e.target.value)} required placeholder="e.g. Scholarship application" /></label>
      <label className="block text-sm">Quantity<input className={inp} type="number" min={1} max={10} value={qty} onChange={(e) => setQty(Number(e.target.value))} /></label>
      <label className="block text-sm">Collection method
        <select className={inp} value={method} onChange={(e) => setMethod(e.target.value)}>
          <option>Pick-up at CICS Office</option>
          <option>Authorized representative</option>
        </select>
      </label>
      <label className="block text-sm">Supporting file {dt.requires_attachment ? "*" : "(optional)"} (PDF, JPG or PNG, max 2 MB)
        <input className={inp} type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </label>
      {err && <p className="text-sm text-red-700">{err}</p>}
      <button disabled={busy} className="bg-red-900 text-white rounded-lg px-4 py-2 disabled:opacity-60">{busy ? "Submitting..." : "Submit request"}</button>
    </form>
  );
}

export default function Page() {
  return <Shell>{(p) => <Form p={p} />}</Shell>;
}
