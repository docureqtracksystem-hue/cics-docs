"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (error) setMsg(error.message);
      else if (!data.session)
        setMsg("Account created. Check your email to confirm, then log in.");
      else router.replace("/");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message);
      else router.replace("/");
    }
    setBusy(false);
  }

  const inp = "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200";
  const ok = msg.startsWith("Account created");

  return (
    <main className="min-h-screen bg-sky-50 md:grid md:grid-cols-2">
      <section className="flex flex-col items-center justify-center bg-night-900 px-6 py-10 text-center text-white md:py-0">
        <div className="flex items-center gap-4">
          <img src="/zppsu-logo.png" alt="ZPPSU" className="h-16 w-16 object-contain md:h-24 md:w-24" />
          <img src="/cics-logo.png" alt="CICS" className="h-16 w-16 rounded-full bg-white object-contain p-0.5 md:h-24 md:w-24" />
        </div>
        <div className="mt-5 text-[11px] font-semibold uppercase tracking-widest text-sky-300">Zamboanga Peninsula Polytechnic State University</div>
        <h2 className="mt-2 text-2xl font-bold md:text-3xl">College of Information and Computing Sciences</h2>
        <p className="mt-2 hidden max-w-sm text-sm text-sky-200/80 md:block">Request school documents and follow each request from submission through release.</p>
      </section>

      <section className="flex items-center justify-center p-4 md:p-10">
        <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-widest text-sky-700">Document services</div>
            <h1 className="mt-1 text-2xl font-bold text-night-900">{mode === "login" ? "Log in" : "Create account"}<span className="text-sky-500">.</span></h1>
            <p className="mt-1 text-sm text-slate-500">
              {mode === "login" ? "Log in to your account" : "Create a student account"}
            </p>
          </div>

          {mode === "signup" && (
            <input
              className={inp}
              placeholder="Full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          )}
          <input
            className={inp}
            type="email"
            placeholder="Institutional email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className={inp}
            type="password"
            placeholder="Password (min. 6 characters)"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {msg && <p className={`text-sm ${ok ? "text-emerald-700" : "text-red-700"}`}>{msg}</p>}

          <button
            disabled={busy}
            className="w-full rounded-xl bg-night-900 py-2.5 text-sm font-semibold text-white hover:bg-night-800 disabled:opacity-60"
          >
            {busy ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}
          </button>

          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setMsg("");
            }}
            className="w-full text-sm text-sky-700 underline"
          >
            {mode === "login" ? "No account? Sign up" : "Have an account? Log in"}
          </button>
        </form>
      </section>
    </main>
  );
}
