"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    async function route() {
      const { data } = await supabase.auth.getSession();
      router.replace(data.session ? "/dashboard" : "/login");
    }

    route();
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4 text-sm text-stone-500">
      글 작업실로 이동하는 중입니다.
    </main>
  );
}
