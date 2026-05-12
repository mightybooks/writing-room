"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Loading } from "@/components/Loading";
import { formatDate } from "@/lib/constants";
import { supabase } from "@/lib/supabase";
import type { Post } from "@/lib/types";

export default function PostsPage() {
  return (
    <AppShell>
      {({ defaultGroupId }) => <Posts defaultGroupId={defaultGroupId} />}
    </AppShell>
  );
}

function Posts({ defaultGroupId }: { defaultGroupId: string | null }) {
  const [posts, setPosts] = useState<Post[] | null>(null);

  useEffect(() => {
    async function load() {
      if (!defaultGroupId) {
        setPosts([]);
        return;
      }
      const { data } = await supabase
        .from("posts")
        .select("*, profiles(id, display_name, email)")
        .eq("group_id", defaultGroupId)
        .eq("is_hidden", false)
        .order("created_at", { ascending: false });
      setPosts((data ?? []) as Post[]);
    }

    load();
  }, [defaultGroupId]);

  if (!posts) return <Loading />;

  return (
    <>
      <PageHeader
        title="글 목록"
        description="모임원이 제출한 글을 읽고 인쇄용 화면으로 열람할 수 있습니다."
        action={
          <Link href="/posts/new" className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700">
            새 글 쓰기
          </Link>
        }
      />
      <div className="grid gap-3">
        {posts.map((post) => (
          <Link key={post.id} href={`/posts/${post.id}`} className="rounded-lg border border-stone-200 bg-white p-6 hover:bg-stone-50">
            <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
              <div>
                <h2 className="text-lg font-semibold">{post.title}</h2>
                <div className="mt-2 text-base text-stone-700">
                  {post.profiles?.display_name ?? "작성자"} · {post.category ?? "기타"}
                </div>
              </div>
              <div className="text-base text-stone-700">{formatDate(post.created_at)}</div>
            </div>
          </Link>
        ))}
        {!posts.length ? <div className="rounded-lg border border-stone-200 bg-white p-5 text-base text-stone-700">아직 제출된 글이 없습니다.</div> : null}
      </div>
    </>
  );
}
