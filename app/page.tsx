"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Shell from "@/components/Shell";
import { STATUSES } from "@/components/Pill";
import { supabase } from "@/lib/supabase";
import { Profile } from "@/lib/useProfile";

type N = { id: number; message: string; is_read: boolean; created_at: string; request_id: string | null };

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
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Welcome, {p.full_name}</h1>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {STATUSES.map((s) => (
          <div key={s} className="bg-white rounded-xl border p-3 text-center">
            <div className="text-2xl font-bold text-red-900">{counts[s] ?? 0}</div>
            <div className="text-xs text-gray-500">{s}</div>
          </div>
        ))}
      </div>
      {p.role === "student" && (
        <div className="bg-white rounded-xl border p-4">
          <div className="flex justify-between mb-2">
            <h2 className="font-semibold">Notifications</h2>
            <button onClick={readAll} className="text-sm text-red-900 underline">Mark all read</button>
          </div>
          {notes.length === 0 && <p className="text-sm text-gray-500">No notifications yet.</p>}
          {notes.map((n) => (
            <Link key={n.id} href={n.request_id ? `/requests/${n.request_id}` : "#"} className={`block py-2 border-b text-sm ${n.is_read ? "text-gray-500" : "font-semibold"}`}>
              {n.message}
              <div className="text-xs text-gray-400">{new Date(n.created_at).toLocaleString("en-PH")}</div>
            </Link>
          ))}
        </div>
      )}
      <Link href={p.role === "student" ? "/catalog" : "/requests"} className="inline-block bg-red-900 text-white rounded-lg px-4 py-2">
        {p.role === "student" ? "Request a document" : "Open request queue"}
      </Link>
    </div>
  );
}

export default function Page() {
  return <Shell>{(p) => <Dash p={p} />}</Shell>;
}
