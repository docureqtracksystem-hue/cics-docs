"use client";
import { useCallback, useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { supabase } from "@/lib/supabase";
import { Profile } from "@/lib/useProfile";

type DT = { id: string; name: string; requirements: string | null; is_active: boolean };
const inp = "border rounded-lg p-1 bg-white text-sm";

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
    <div className="border-t py-2 flex flex-wrap gap-2 items-center text-sm">
      <div className="w-48"><b>{u.full_name || "(no name)"}</b><div className="text-xs text-gray-500">{u.email}</div></div>
      <select className={inp} value={role} onChange={(e) => setRole(e.target.value as Profile["role"])}>
        <option>student</option><option>faculty</option><option>admin</option>
      </select>
      <input className={`${inp} w-28`} placeholder="Student no." value={sn} onChange={(e) => setSn(e.target.value)} />
      <input className={`${inp} w-20`} placeholder="Program" value={pr} onChange={(e) => setPr(e.target.value)} />
      <input className={`${inp} w-16`} placeholder="Year" value={yr} onChange={(e) => setYr(e.target.value)} />
      <button onClick={save} className="bg-red-900 text-white rounded-lg px-3 py-1">Save</button>
      <span className="text-xs text-gray-500">{msg}</span>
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
    <div className="space-y-4">
      <div className="bg-white rounded-xl border p-4">
        <h2 className="font-semibold mb-2">Document types</h2>
        {types.map((d) => (
          <div key={d.id} className="border-t py-2 flex justify-between items-center text-sm">
            <span>{d.name} {!d.is_active && <i className="text-gray-400">(inactive)</i>}</span>
            <button onClick={() => toggle(d)} className="border border-red-900 text-red-900 rounded-lg px-3 py-1">{d.is_active ? "Deactivate" : "Activate"}</button>
          </div>
        ))}
        <div className="flex gap-2 mt-3">
          <input className={`${inp} flex-1`} placeholder="New document type name" value={name} onChange={(e) => setName(e.target.value)} />
          <button onClick={add} className="bg-red-900 text-white rounded-lg px-3 py-1">Add</button>
        </div>
      </div>
      <div className="bg-white rounded-xl border p-4">
        <h2 className="font-semibold mb-2">Users</h2>
        {users.map((u) => <UserRow key={u.id} u={u} />)}
      </div>
    </div>
  );
}

export default function Page() {
  return <Shell>{(p) => <Admin p={p} />}</Shell>;
}
