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
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white border-b px-4 py-3 flex flex-wrap items-center gap-4">
        <b className="text-red-900">CICS Docs</b>
        <nav className="flex gap-1 flex-1 flex-wrap">
          {links.map(([h, t]) => (
            <Link key={h} href={h} className={`px-3 py-1 rounded-lg text-sm ${path === h ? "bg-red-50 text-red-900 font-semibold" : "text-gray-600"}`}>{t}</Link>
          ))}
        </nav>
        <span className="text-sm text-gray-600">{profile.full_name} · {profile.role}</span>
        <button
          onClick={async () => { await supabase.auth.signOut(); router.replace("/login"); }}
          className="text-sm border border-red-900 text-red-900 rounded-lg px-3 py-1"
        >Log out</button>
      </header>
      <main className="max-w-4xl mx-auto p-4">{children(profile)}</main>
    </div>
  );
}
