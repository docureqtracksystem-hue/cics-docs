"use client";
import { useCallback, useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { supabase } from "@/lib/supabase";
import { Profile } from "@/lib/useProfile";

type DT = { id: string; name: string; requirements: string | null; is_active: boolean };
const inp = "rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200";
const card = "rounded-2xl border border-slate-200 bg-white p-5";

function UserRow({ u }: { u: Profile }) {
  const [role, setRole] = useState<Profile["role"]>(u.role);
  const [sn, setSn] = useState(u.student_number ?? "");
  const [pr, setPr] = useState(u.program ?? "");
  const [yr, setYr] = useState(u.year_level ? String(u.year_level) : "");
  const [msg, setMsg] = useState("");
  async function save() {
    const { error } = await supabase.from("profiles")
      .update({ role, student_number: sn || null, program: pr || null, year_level: yr ? Number(yr) : null })
      .eq("id", u.id);
    setMsg(error ? error.message : "Saved");
  }
  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 py-3 text-sm">
      <div className="w-52"><b className="text-night-900">{u.full_name || "(no name)"}</b><div className="text-xs text-slate-500">{u.email}</div></div>
      <select className={inp} value={role} onChange={(e) => setRole(e.target.value as Profile["role"])}>
        <option>student</option><option>faculty</option><option>admin</option>
      </select>
      <input className={`${inp} w-28`} placeholder="Student no." value={sn} onChange={(e) => setSn(e.target.value)} />
      <input className={`${inp} w-20`} placeholder="Program" value={pr} onChange={(e) => setPr(e.target.value)} />
      <input className={`${inp} w-16`} placeholder="Year" value={yr} onChange={(e) => setYr(e.target.value)} />
      <button onClick={save} className="rounded-lg bg-night-900 px-3 py-1.5 text-sm font-semibold text-white hover:bg-night-800">Save</button>
      <span className="text-xs text-slate-500">{msg}</span>
    </div>
  );
}

function Admin({ p }: { p: Profile }) {
  const [types, setTypes] = useState<DT[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [name, setName] = useState("");
  const load = useCallback(async () => {
    const t = await supabase.from("document_types").select("*").order("name");
    setTypes((t.data ?? []) as DT[]);
    const u = await supabase.from("profiles").select("*").order("created_at");
    setUsers((u.data ?? []) as Profile[]);
  }, []);
  useEffect(() => { load(); }, [load]);
  async function toggle(d: DT) { await supabase.from("document_types").update({ is_active: !d.is_active }).eq("id", d.id); load(); }
  async function add() {
    if (!name.trim()) return;
    await supabase.from("document_types").insert({ name: name.trim() });
    setName(""); load();
  }
  if (p.role !== "admin") return <p>Admins only.</p>;
  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-widest text-sky-700">Administration</div>
        <h1 className="mt-1 text-3xl font-bold text-night-900">Admin<span className="text-sky-500">.</span></h1>
        <p className="mt-1 text-sm text-slate-500">Manage document types and user roles.</p>
      </div>
      <div className={card}>
        <h2 className="mb-2 font-semibold text-night-900">Document types</h2>
        {types.map((d) => (
          <div key={d.id} className="flex items-center justify-between border-t border-slate-100 py-3 text-sm">
            <span className="text-slate-800">{d.name} {!d.is_active && <i className="text-slate-400">(inactive)</i>}</span>
            <button onClick={() => toggle(d)} className="rounded-lg border border-night-900 px-3 py-1.5 text-sm font-semibold text-night-900 hover:bg-sky-50">{d.is_active ? "Deactivate" : "Activate"}</button>
          </div>
        ))}
        <div className="mt-4 flex gap-2">
          <input className={`${inp} flex-1`} placeholder="New document type name" value={name} onChange={(e) => setName(e.target.value)} />
          <button onClick={add} className="rounded-lg bg-night-900 px-4 py-1.5 text-sm font-semibold text-white hover:bg-night-800">Add</button>
        </div>
      </div>
      <div className={card}>
        <h2 className="mb-2 font-semibold text-night-900">Users</h2>
        {users.map((u) => <UserRow key={u.id} u={u} />)}
      </div>
    </div>
  );
}

export default function Page() {
  return <Shell>{(p) => <Admin p={p} />}</Shell>;
}
