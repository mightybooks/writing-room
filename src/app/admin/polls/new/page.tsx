"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Notice } from "@/components/Notice";
import { getErrorMessage } from "@/lib/constants";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/lib/types";

export default function NewPollPage() {
  return (
    <AppShell requireAdmin>
      {({ profile, defaultGroupId }) => <NewPoll profile={profile} defaultGroupId={defaultGroupId} />}
    </AppShell>
  );
}

function NewPoll({ profile, defaultGroupId }: { profile: Profile; defaultGroupId: string | null }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [options, setOptions] = useState("1안\n2안");
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!defaultGroupId) return setError("소속 모임을 찾을 수 없습니다.");
    const { data, error: pollError } = await supabase
      .from("polls")
      .insert({ group_id: defaultGroupId, title, description, created_by: profile.id })
      .select("id")
      .single();
    if (pollError) return setError(getErrorMessage(pollError));
    const rows = options.split("\n").map((label) => label.trim()).filter(Boolean).map((label) => ({ poll_id: data.id, label }));
    const { error: optionError } = await supabase.from("poll_options").insert(rows);
    if (optionError) return setError(getErrorMessage(optionError));
    router.replace(`/polls/${data.id}`);
  }

  return (
    <>
      <PageHeader title="투표 생성" description="한 줄에 하나씩 선택지를 입력합니다." />
      <form onSubmit={submit} className="space-y-4 rounded-lg border border-stone-200 bg-white p-5">
        {error ? <Notice tone="danger">{error}</Notice> : null}
        <label className="block text-sm"><span className="mb-2 block font-medium">제목</span><input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-md border border-stone-300 px-3 py-2" required /></label>
        <label className="block text-sm"><span className="mb-2 block font-medium">설명</span><textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="w-full rounded-md border border-stone-300 px-3 py-2" /></label>
        <label className="block text-sm"><span className="mb-2 block font-medium">선택지</span><textarea value={options} onChange={(e) => setOptions(e.target.value)} rows={6} className="w-full rounded-md border border-stone-300 px-3 py-2" required /></label>
        <button className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white">생성</button>
      </form>
    </>
  );
}
