"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Loading } from "@/components/Loading";
import { Notice } from "@/components/Notice";
import { formatDate } from "@/lib/constants";
import { supabase } from "@/lib/supabase";
import type { Post, Profile } from "@/lib/types";

export default function PostDetailPage() {
  return (
    <AppShell>
      {({ profile }) => <PostDetail profile={profile} />}
    </AppShell>
  );
}

function PostDetail({ profile }: { profile: Profile }) {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from("posts").select("*, profiles(id, display_name, email)").eq("id", params.id).single();
      setPost(data as Post | null);
      setLoading(false);
    }

    load();
  }, [params.id]);

  async function hidePost() {
    if (!post) return;
    await supabase.from("posts").update({ is_hidden: true }).eq("id", post.id);
    router.replace("/posts");
  }

  if (loading) return <Loading />;
  if (!post) return <Notice>글을 찾을 수 없습니다.</Notice>;

  const canEdit = post.author_id === profile.id;
  const canHide = canEdit || profile.role === "admin";

  return (
    <>
      <PageHeader
        title={post.title}
        description={`${post.profiles?.display_name ?? "작성자"} · ${post.category ?? "기타"} · ${formatDate(post.created_at)}`}
        action={
          <div className="flex flex-wrap gap-2">
            <Link href={`/posts/${post.id}/print`} className="rounded-md border border-stone-300 px-4 py-2 text-sm hover:bg-stone-100">
              인쇄용 보기
            </Link>
            {canEdit ? (
              <Link href={`/posts/${post.id}/edit`} className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700">
                수정
              </Link>
            ) : null}
            {canHide ? (
              <button onClick={hidePost} className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-600 hover:bg-stone-100">
                숨김
              </button>
            ) : null}
          </div>
        }
      />
      <article className="rounded-lg border border-stone-200 bg-white p-5 md:p-8">
        <div className="whitespace-pre-wrap text-base leading-8 text-stone-900">{post.content}</div>
      </article>
      <div className="mt-5 rounded-lg border border-stone-200 bg-stone-50 p-4 text-sm leading-6 text-stone-600">
        피드백 기능은 추후 추가 예정입니다. 현재 합평은 모임 진행 중 구두 또는 별도 채널에서 진행합니다.
      </div>
    </>
  );
}
