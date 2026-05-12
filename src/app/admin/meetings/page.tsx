"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Loading } from "@/components/Loading";
import { formatDate } from "@/lib/constants";
import { supabase } from "@/lib/supabase";
import type { Meeting } from "@/lib/types";

export default function MeetingsPage() {
  return (
    <AppShell requireAdmin>
      {({ defaultGroupId }) => <Meetings defaultGroupId={defaultGroupId} />}
    </AppShell>
  );
}

function Meetings({ defaultGroupId }: { defaultGroupId: string | null }) {
  const [meetings, setMeetings] = useState<Meeting[] | null>(null);

  useEffect(() => {
    async function load() {
      if (!defaultGroupId) return setMeetings([]);
      const { data } = await supabase.from("meetings").select("*").eq("group_id", defaultGroupId).order("meeting_date", { ascending: false });
      setMeetings((data ?? []) as Meeting[]);
    }
    load();
  }, [defaultGroupId]);

  if (!meetings) return <Loading />;

  return (
    <>
      <PageHeader title="모임 회차" description="회차를 만들고 출석 체크 화면으로 이동합니다." action={<Link href="/admin/meetings/new" className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white">회차 생성</Link>} />
      <div className="space-y-3">
        {meetings.map((meeting) => (
          <Link key={meeting.id} href={`/admin/meetings/${meeting.id}/attendance`} className="block rounded-lg border border-stone-200 bg-white p-5 hover:bg-stone-50">
            <div className="font-semibold">{meeting.title}</div>
            <div className="mt-2 text-sm text-stone-500">{formatDate(meeting.meeting_date)}</div>
          </Link>
        ))}
        {!meetings.length ? <div className="rounded-lg border border-stone-200 bg-white p-5 text-sm text-stone-500">아직 회차가 없습니다.</div> : null}
      </div>
    </>
  );
}
