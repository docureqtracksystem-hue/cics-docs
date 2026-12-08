"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function ResetPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    if (password !== confirm) {
      setMsg("Passwords do not match.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setMsg(error.message);
      return;
    }
    setDone(true);
    setTimeout(() => router.replace("/"), 1500);
  }

  const inp = "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200";

  return (
    <main className="flex min-h-screen items-center justify-center bg-sky-50 p-4">
      <div className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-widest text-sky-700">Document services</div>
          <h1 className="mt-1 text-2xl font-bold text-night-900">New password<span className="text-sky-500">.</span></h1>
        </div>

        {done ? (
          <p className="text-sm text-emerald-700">Password updated. Taking you to your dashboard...</p>
        ) : !ready ? (
          <div className="space-y-3 text-sm text-slate-600">
            <p>Checking your reset link... If nothing happens, the link may have expired.</p>
            <a href="/login" className="text-sky-700 underline">Back to log in</a>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="relative">
              <input className={`${inp} pr-16`} type={show ? "text" : "password"} placeholder="New password (min. 6 characters)" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-sky-700">{show ? "Hide" : "Show"}</button>
            </div>
            <input className={inp} type={show ? "text" : "password"} placeholder="Confirm new password" minLength={6} value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
            {msg && <p className="text-sm text-red-700">{msg}</p>}
            <button disabled={busy} className="w-full rounded-xl bg-night-900 py-2.5 text-sm font-semibold text-white hover:bg-night-800 disabled:opacity-60">{busy ? "Please wait..." : "Save new password"}</button>
          </form>
        )}
      </div>
    </main>
  );
}
