"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PostFontControls, usePostFontSize } from "@/components/PostFontControls";
import { formatDate } from "@/lib/constants";
import { supabase } from "@/lib/supabase";
import type { Post } from "@/lib/types";

export default function PrintPostPage() {
  const params = useParams<{ id: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const { fontSize, updateFontSize } = usePostFontSize();

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from("posts").select("*, profiles(id, display_name, email)").eq("id", params.id).single();
      setPost(data as Post | null);
    }

    load();
  }, [params.id]);

  return (
    <main className="min-h-screen bg-stone-100 px-4 py-6 text-stone-950 print:bg-white print:px-0 print:py-0">
      <div className="print-hidden mx-auto mb-4 flex w-full max-w-[840px] flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <PostFontControls value={fontSize} onChange={updateFontSize} />
        <button onClick={() => window.print()} className="min-h-10 rounded-md bg-stone-900 px-4 py-2.5 text-base font-medium text-white">
          인쇄하기
        </button>
      </div>
      <article className="mx-auto min-h-[1120px] w-full max-w-[840px] bg-white px-8 py-10 shadow-sm print:min-h-0 print:max-w-none print:px-0 print:py-0 print:shadow-none md:px-14 md:py-14">
        {!post ? (
          <div className="text-base text-stone-700">글을 불러오는 중입니다.</div>
        ) : (
          <>
            <header className="border-b border-stone-300 pb-6">
              <h1 className="text-3xl font-semibold leading-tight">{post.title}</h1>
              <p className="mt-4 text-base text-stone-700">
                {post.profiles?.display_name ?? "작성자"} · {formatDate(post.created_at)}
              </p>
            </header>
            <div className="whitespace-pre-wrap py-10 leading-loose" style={{ fontSize: Math.max(fontSize, 18) }}>{post.content}</div>
            <footer className="mt-12 border-t border-stone-300 pt-5 text-sm leading-6 text-stone-700">
              이 글의 저작권은 작성자에게 있으며, 본 모임의 합평 및 열람 목적으로만 사용할 수 있습니다. 무단 복제, 배포, 외부 공유를 금합니다.
            </footer>
          </>
        )}
      </article>
    </main>
  );
}
