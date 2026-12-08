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
    <div>
      <h1 className="text-xl font-bold mb-3">Document Catalog</h1>
      <div className="grid sm:grid-cols-2 gap-3">
        {list.map((d) => (
          <div key={d.id} className="bg-white rounded-xl border p-4">
            <h2 className="font-semibold">{d.name}</h2>
            <p className="text-sm text-gray-600">{d.description}</p>
            <p className="text-xs text-gray-500 mt-2">Requirements: {d.requirements || "None"}<br />Processing: {d.processing_days} · Fee: {d.fee}</p>
            <Link href={`/request/${d.id}`} className="inline-block mt-3 bg-red-900 text-white rounded-lg px-3 py-1 text-sm">Request</Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Page() {
  return <Shell>{() => <Catalog />}</Shell>;
}
