"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Shell from "@/components/Shell";
import { supabase } from "@/lib/supabase";

type DT = { id: string; name: string; description: string | null; requirements: string | null; processing_days: string | null; fee: string | null };

function Catalog() {
  const [list, setList] = useState<DT[]>([]);
  useEffect(() => {
    supabase.from("document_types").select("*").eq("is_active", true).order("name").then(({ data }) => setList((data ?? []) as DT[]));
  }, []);
  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-widest text-sky-700">Document services</div>
        <h1 className="mt-1 text-3xl font-bold text-night-900">Document catalog<span className="text-sky-500">.</span></h1>
        <p className="mt-1 text-sm text-slate-500">Choose the document you want to request.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {list.map((d) => (
          <div key={d.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-sky-300">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-night-900">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="M9 13h6M9 17h6" /></svg>
              </span>
              <div>
                <h2 className="font-semibold text-night-900">{d.name}</h2>
                <p className="mt-1 text-sm text-slate-600">{d.description}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {d.processing_days && <span className="rounded-full bg-sky-100 px-2.5 py-1 font-medium text-sky-800">Processing: {d.processing_days}</span>}
              {d.fee && <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">Fee: {d.fee}</span>}
            </div>
            <p className="mt-3 text-xs text-slate-500">Requirements: {d.requirements || "None"}</p>
            <Link href={`/request/${d.id}`} className="mt-4 inline-block self-start rounded-xl bg-night-900 px-4 py-2 text-sm font-semibold text-white hover:bg-night-800">Request</Link>
          </div>
        ))}
      </div>
      {list.length === 0 && <p className="text-sm text-slate-500">No documents available yet.</p>}
    </div>
  );
}

export default function Page() {
  return <Shell>{() => <Catalog />}</Shell>;
}
