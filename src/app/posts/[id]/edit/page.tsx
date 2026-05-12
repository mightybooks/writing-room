"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Loading } from "@/components/Loading";
import { Notice } from "@/components/Notice";
import { getErrorMessage, postCategories } from "@/lib/constants";
import { supabase } from "@/lib/supabase";
import type { Post, Profile } from "@/lib/types";

export default function EditPostPage() {
  return (
    <AppShell>
      {({ profile }) => <EditPost profile={profile} />}
    </AppShell>
  );
}

function EditPost({ profile }: { profile: Profile }) {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(postCategories[0]);
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from("posts").select("*").eq("id", params.id).single();
      const loaded = data as Post | null;
      setPost(loaded);
      setTitle(loaded?.title ?? "");
      setCategory(loaded?.category ?? postCategories[0]);
      setContent(loaded?.content ?? "");
    }

    load();
  }, [params.id]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!post || post.author_id !== profile.id) return;
    const { error: updateError } = await supabase
      .from("posts")
      .update({ title, category, content, updated_at: new Date().toISOString() })
      .eq("id", post.id)
      .eq("author_id", profile.id);
    if (updateError) {
      setError(getErrorMessage(updateError));
      return;
    }
    router.replace(`/posts/${post.id}`);
  }

  if (!post) return <Loading />;
  if (post.author_id !== profile.id) return <Notice>작성자 본인만 원문을 수정할 수 있습니다.</Notice>;

  return (
    <>
      <PageHeader title="글 수정" description="운영자는 원문을 직접 수정하지 않습니다." />
      <form onSubmit={submit} className="space-y-4 rounded-lg border border-stone-200 bg-white p-5">
        {error ? <Notice tone="danger">{error}</Notice> : null}
        <label className="block text-sm">
          <span className="mb-2 block font-medium">제목</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} className="w-full rounded-md border border-stone-300 px-3 py-2" required />
        </label>
        <label className="block text-sm">
          <span className="mb-2 block font-medium">카테고리</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="w-full rounded-md border border-stone-300 px-3 py-2">
            {postCategories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-2 block font-medium">본문</span>
          <textarea value={content} onChange={(event) => setContent(event.target.value)} rows={18} className="w-full rounded-md border border-stone-300 px-3 py-3 leading-7" required />
        </label>
        <button className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700">수정 저장</button>
      </form>
    </>
  );
}
