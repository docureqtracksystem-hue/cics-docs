"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "./supabase";

export type Profile = {
  id: string;
  full_name: string;
  email: string;
  role: "student" | "faculty" | "admin";
  student_number: string | null;
  program: string | null;
  year_level: number | null;
};

export function useProfile() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace("/login"); return; }
      const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      if (error) setError(error.message);
      else setProfile(data as Profile);
    })();
  }, [router]);
  return { profile, error };
}
