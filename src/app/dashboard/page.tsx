"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Loading } from "@/components/Loading";
import { formatDate } from "@/lib/constants";
import { supabase } from "@/lib/supabase";
import type { Attendance, LedgerEntry, Poll, Post, Profile } from "@/lib/types";

type DashboardData = {
  posts: Post[];
  polls: Poll[];
  attendance: Attendance[];
  ledger: LedgerEntry[];
};

export default function DashboardPage() {
  return (
    <AppShell>
      {({ profile, defaultGroupId }) => <Dashboard profile={profile} defaultGroupId={defaultGroupId} />}
    </AppShell>
  );
}

function Dashboard({ profile, defaultGroupId }: { profile: Profile; defaultGroupId: string | null }) {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    async function load() {
      if (!defaultGroupId) {
        setData({ posts: [], polls: [], attendance: [], ledger: [] });
        return;
      }

      const [posts, polls, attendance, ledger] = await Promise.all([
        supabase
          .from("posts")
          .select("*, profiles(id, display_name, email)")
          .eq("group_id", defaultGroupId)
          .eq("is_hidden", false)
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("polls")
          .select("*")
          .eq("group_id", defaultGroupId)
          .eq("status", "open")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("attendance")
          .select("*, meetings(*)")
          .eq("profile_id", profile.id)
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("ledger_entries")
          .select("*")
          .eq("profile_id", profile.id)
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      setData({
        posts: (posts.data ?? []) as Post[],
        polls: (polls.data ?? []) as Poll[],
        attendance: (attendance.data ?? []) as Attendance[],
        ledger: (ledger.data ?? []) as LedgerEntry[],
      });
    }

    load();
  }, [defaultGroupId, profile.id]);

  if (!data) return <Loading />;

  const lateOrAbsent = data.attendance.filter((item) => item.status === "지각" || item.status === "결석").length;
  const unpaid = data.ledger.filter((item) => item.status === "미납" || item.status === "확인 필요");

  return (
    <>
      <PageHeader title="대시보드" description="오늘 확인할 글, 투표, 출석과 정산 상태를 모았습니다." />
      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard label="최근 출석 기록" value={`${data.attendance.length}건`} />
        <SummaryCard label="지각/결석" value={`${lateOrAbsent}건`} />
        <SummaryCard label="미납/확인 필요" value={`${unpaid.length}건`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ListPanel title="최근 제출 글" href="/posts">
          {data.posts.map((post) => (
            <Link key={post.id} href={`/posts/${post.id}`} className="block rounded-md border border-stone-200 p-5 hover:bg-stone-50">
              <div className="text-base font-medium">{post.title}</div>
              <div className="mt-2 text-base text-stone-700">
                {post.profiles?.display_name ?? "작성자"} · {formatDate(post.created_at)}
              </div>
            </Link>
          ))}
        </ListPanel>
        <ListPanel title="진행 중인 투표" href="/polls">
          {data.polls.map((poll) => (
            <Link key={poll.id} href={`/polls/${poll.id}`} className="block rounded-md border border-stone-200 p-5 hover:bg-stone-50">
              <div className="text-base font-medium">{poll.title}</div>
              <div className="mt-2 text-base text-stone-700">{formatDate(poll.created_at)}</div>
            </Link>
          ))}
        </ListPanel>
      </div>
    </>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-5">
      <div className="text-base text-stone-700">{label}</div>
      <div className="mt-3 text-2xl font-semibold">{value}</div>
    </div>
  );
}

function ListPanel({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Link href={href} className="text-base text-stone-700 hover:text-stone-950">
          전체 보기
        </Link>
      </div>
      <div className="space-y-3">{children || <div className="text-base text-stone-700">아직 항목이 없습니다.</div>}</div>
    </section>
  );
}
