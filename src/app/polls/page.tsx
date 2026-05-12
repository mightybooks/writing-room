"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Loading } from "@/components/Loading";
import { formatDate, pollStatusLabels } from "@/lib/constants";
import { supabase } from "@/lib/supabase";
import type { Poll } from "@/lib/types";

export default function PollsPage() {
  return (
    <AppShell>
      {({ defaultGroupId, profile }) => <Polls defaultGroupId={defaultGroupId} isAdmin={profile.role === "admin"} />}
    </AppShell>
  );
}

function Polls({ defaultGroupId, isAdmin }: { defaultGroupId: string | null; isAdmin: boolean }) {
  const [polls, setPolls] = useState<Poll[] | null>(null);

  useEffect(() => {
    async function load() {
      if (!defaultGroupId) {
        setPolls([]);
        return;
      }
      const { data } = await supabase.from("polls").select("*").eq("group_id", defaultGroupId).order("created_at", { ascending: false });
      setPolls((data ?? []) as Poll[]);
    }

    load();
  }, [defaultGroupId]);

  if (!polls) return <Loading />;

  return (
    <>
      <PageHeader
        title="투표"
        description="모임 일정이나 선택지에 가능/어려움/애매함으로 응답합니다."
        action={isAdmin ? <Link href="/admin/polls/new" className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white">투표 생성</Link> : null}
      />
      <div className="grid gap-4 md:grid-cols-2">
        {polls.map((poll) => (
          <Link key={poll.id} href={`/polls/${poll.id}`} className="rounded-lg border border-stone-200 bg-white p-5 hover:bg-stone-50">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">{poll.title}</h2>
              <span className={`rounded px-3 py-1.5 text-sm font-medium ${poll.status === "open" ? "bg-emerald-100 text-emerald-800" : "bg-stone-100 text-stone-800"}`}>
                {pollStatusLabels[poll.status]}
              </span>
            </div>
            <p className="line-clamp-2 text-base leading-7 text-stone-700">{poll.description ?? "설명 없음"}</p>
            <div className="mt-4 text-base text-stone-600">{formatDate(poll.created_at)}</div>
          </Link>
        ))}
        {!polls.length ? <div className="rounded-lg border border-stone-200 bg-white p-5 text-sm text-stone-500">아직 투표가 없습니다.</div> : null}
      </div>
    </>
  );
}
