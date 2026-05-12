"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Notice } from "@/components/Notice";
import { getErrorMessage } from "@/lib/constants";
import { supabase } from "@/lib/supabase";

export default function NewMeetingPage() {
  return (
    <AppShell requireAdmin>
      {({ defaultGroupId }) => <NewMeeting defaultGroupId={defaultGroupId} />}
    </AppShell>
  );
}

function NewMeeting({ defaultGroupId }: { defaultGroupId: string | null }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [memo, setMemo] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!defaultGroupId) return setError("소속 모임을 찾을 수 없습니다.");
    const { error: insertError } = await supabase.from("meetings").insert({ group_id: defaultGroupId, title, meeting_date: date, memo });
    if (insertError) return setError(getErrorMessage(insertError));
    router.replace("/admin/meetings");
  }

  return (
    <>
      <PageHeader title="모임 회차 생성" />
      <form onSubmit={submit} className="space-y-4 rounded-lg border border-stone-200 bg-white p-5">
        {error ? <Notice tone="danger">{error}</Notice> : null}
        <label className="block text-sm"><span className="mb-2 block font-medium">제목</span><input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-md border border-stone-300 px-3 py-2" required /></label>
        <label className="block text-sm"><span className="mb-2 block font-medium">날짜</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-md border border-stone-300 px-3 py-2" required /></label>
        <label className="block text-sm"><span className="mb-2 block font-medium">메모</span><textarea value={memo} onChange={(e) => setMemo(e.target.value)} rows={4} className="w-full rounded-md border border-stone-300 px-3 py-2" /></label>
        <button className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white">저장</button>
      </form>
    </>
  );
}
