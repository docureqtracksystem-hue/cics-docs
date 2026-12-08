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

function List({ p }: { p: Profile }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");
  const [f, setF] = useState("");
  const staff = p.role !== "student";
  useEffect(() => {
    supabase.from("requests")
      .select("id,ref_no,status,updated_at,document_types(name),profiles!requests_student_id_fkey(full_name,student_number)")
      .order("updated_at", { ascending: false })
      .then(({ data }) => setRows((data ?? []) as unknown as Row[]));
  }, []);
  const shown = rows.filter((r) =>
    (!f || r.status === f) &&
    `${r.ref_no} ${r.document_types?.name} ${r.profiles?.full_name} ${r.profiles?.student_number}`.toLowerCase().includes(q.toLowerCase())
  );
  return (
    <div>
      <h1 className="text-xl font-bold mb-3">{staff ? "Request Queue" : "My Requests"}</h1>
      <div className="flex gap-2 mb-3">
        <input className="flex-1 border rounded-lg p-2 bg-white" placeholder="Search reference, document, student" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="border rounded-lg p-2 bg-white" value={f} onChange={(e) => setF(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="bg-white rounded-xl border overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-gray-500"><th className="p-2">Reference</th>{staff && <th className="p-2">Student</th>}<th className="p-2">Document</th><th className="p-2">Updated</th><th className="p-2">Status</th></tr></thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id} className="border-t hover:bg-red-50">
                <td className="p-2"><Link className="text-red-900 underline" href={`/requests/${r.id}`}>{r.ref_no}</Link></td>
                {staff && <td className="p-2">{r.profiles?.full_name}</td>}
                <td className="p-2">{r.document_types?.name}</td>
                <td className="p-2">{new Date(r.updated_at).toLocaleString("en-PH")}</td>
                <td className="p-2"><Pill s={r.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="p-4 text-gray-500 text-sm">No matching requests.</p>}
      </div>
    </div>
  );
}

export default function Page() {
  return <Shell>{(p) => <List p={p} />}</Shell>;
}
