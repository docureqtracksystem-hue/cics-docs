"use client";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useProfile, Profile } from "@/lib/useProfile";

export default function Shell({ children }: { children: (p: Profile) => React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const { profile, error } = useProfile();
  if (error) return <p className="p-6 text-red-700">Error: {error}</p>;
  if (!profile) return <p className="p-6">Loading...</p>;
  const links: [string, string][] = [["/", "Dashboard"]];
  if (profile.role !== "student") links.push(["/requests", "Request Queue"]);
  else links.push(["/catalog", "Catalog"], ["/requests", "My Requests"]);
  if (profile.role === "admin") links.push(["/admin", "Admin"]);
  const initials = ((profile.full_name ?? "") || "?").split(" ").filter(Boolean).map((s) => s[0]).join("").slice(0, 2).toUpperCase();
  const logout = async () => { await supabase.auth.signOut(); router.replace("/login"); };
  const sidebar = (
    <div className="flex h-full flex-col bg-night-900 text-white">
      <div className="flex items-center gap-3 px-5 py-5">
        <img src="/cics-logo.png" alt="CICS" className="h-10 w-10 rounded-full bg-white p-0.5" />
        <div>
          <div className="text-lg font-bold leading-tight">CICS</div>
          <div className="text-[11px] font-semibold uppercase tracking-widest text-sky-300">Student Services</div>
        </div>
      </div>
      <div className="px-5 pb-2 pt-4 text-[11px] font-semibold uppercase tracking-widest text-sky-200/60">Workspace</div>
      <nav className="flex flex-col gap-1 px-3">
        {links.map(([h, t]) => {
          const on = h === "/" ? path === "/" : path.startsWith(h);
          return (
            <Link key={h} href={h} className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${on ? "bg-sky-400/20 text-sky-100" : "text-slate-300 hover:bg-white/5"}`}>{t}</Link>
          );
        })}
      </nav>
      <div className="mt-auto p-4">
        <div className="flex items-center gap-3 rounded-xl border border-white/10 p-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-300 text-sm font-bold text-night-900">{initials}</div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold">{profile.full_name}</div>
            <div className="text-xs capitalize text-slate-400">{profile.role}</div>
          </div>
        </div>
        <button onClick={logout} className="mt-3 w-full rounded-xl bg-white/10 py-2 text-sm font-medium hover:bg-white/20">Log out</button>
      </div>
    </div>
  );
  return (
    <div className="min-h-screen bg-sky-50 md:flex">
      <aside className="hidden md:block md:w-64 md:shrink-0">
        <div className="fixed inset-y-0 w-64">{sidebar}</div>
      </aside>
      <details className="md:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between bg-night-900 px-4 py-3 text-white">
          <span className="font-bold">CICS Student Services</span>
          <span className="text-sm text-sky-300">Menu</span>
        </summary>
        {sidebar}
      </details>
      <div className="min-w-0 flex-1">
        <main className="mx-auto max-w-5xl p-4 md:p-8">{children(profile)}</main>
      </div>
    </div>
  );
}
