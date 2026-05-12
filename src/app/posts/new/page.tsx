"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Notice } from "@/components/Notice";
import { getErrorMessage, postCategories } from "@/lib/constants";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/lib/types";

export default function NewPostPage() {
  return (
    <AppShell>
      {({ profile, defaultGroupId }) => <PostForm profile={profile} defaultGroupId={defaultGroupId} />}
    </AppShell>
  );
}

function PostForm({ profile, defaultGroupId }: { profile: Profile; defaultGroupId: string | null }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(postCategories[0]);
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!defaultGroupId) {
      setError("소속 모임을 찾을 수 없습니다.");
      return;
    }

    const { data, error: insertError } = await supabase
      .from("posts")
      .insert({ group_id: defaultGroupId, author_id: profile.id, title, category, content })
      .select("id")
      .single();

    if (insertError) {
      setError(getErrorMessage(insertError));
      return;
    }

    router.replace(`/posts/${data.id}`);
  }

  return (
    <>
      <PageHeader title="글 올리기" description="작성자의 원문 수정 권한은 작성자 본인에게만 있습니다." />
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
        <button className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700">저장</button>
      </form>
    </>
  );
}
