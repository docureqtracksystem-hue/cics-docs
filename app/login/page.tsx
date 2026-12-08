"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Mode = "login" | "signup" | "forgot";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    if (mode === "signup" && password !== confirm) {
      setMsg("Passwords do not match.");
      return;
    }
    setBusy(true);

    if (mode === "forgot") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setMsg(error ? error.message : "If that email has an account, a reset link is on its way. Check your inbox and spam folder.");
    } else if (mode === "signup") {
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

  function go(m: Mode) {
    setMode(m);
    setMsg("");
    setPassword("");
    setConfirm("");
  }

  const inp = "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200";
  const ok = msg.startsWith("Account created") || msg.startsWith("If that email");
  const title = mode === "login" ? "Log in" : mode === "signup" ? "Create account" : "Reset password";
  const sub = mode === "login" ? "Log in to your account" : mode === "signup" ? "Create a student account" : "Enter your email and we will send you a reset link";

  const eye = (
    <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-sky-700">
      {show ? "Hide" : "Show"}
    </button>
  );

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
            <h1 className="mt-1 text-2xl font-bold text-night-900">{title}<span className="text-sky-500">.</span></h1>
            <p className="mt-1 text-sm text-slate-500">{sub}</p>
          </div>

          {mode === "signup" && (
            <input className={inp} placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          )}
          <input className={inp} type="email" placeholder="Institutional email" value={email} onChange={(e) => setEmail(e.target.value)} required />

          {mode !== "forgot" && (
            <div className="relative">
              <input className={`${inp} pr-16`} type={show ? "text" : "password"} placeholder="Password (min. 6 characters)" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required />
              {eye}
            </div>
          )}
          {mode === "signup" && (
            <input className={inp} type={show ? "text" : "password"} placeholder="Confirm password" minLength={6} value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
          )}

          {mode === "login" && (
            <div className="text-right">
              <button type="button" onClick={() => go("forgot")} className="text-sm text-sky-700 underline">Forgot password?</button>
            </div>
          )}

          {msg && <p className={`text-sm ${ok ? "text-emerald-700" : "text-red-700"}`}>{msg}</p>}

          <button disabled={busy} className="w-full rounded-xl bg-night-900 py-2.5 text-sm font-semibold text-white hover:bg-night-800 disabled:opacity-60">
            {busy ? "Please wait..." : mode === "login" ? "Log in" : mode === "signup" ? "Sign up" : "Send reset link"}
          </button>

          {mode === "forgot" ? (
            <button type="button" onClick={() => go("login")} className="w-full text-sm text-sky-700 underline">Back to log in</button>
          ) : (
            <button type="button" onClick={() => go(mode === "login" ? "signup" : "login")} className="w-full text-sm text-sky-700 underline">
              {mode === "login" ? "No account? Sign up" : "Have an account? Log in"}
            </button>
          )}
        </form>
      </section>
    </main>
  );
}
