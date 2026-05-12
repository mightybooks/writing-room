"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Loading } from "@/components/Loading";
import { formatDate } from "@/lib/constants";
import { supabase } from "@/lib/supabase";
import type { Attendance, LedgerEntry, Post, Profile } from "@/lib/types";

export default function MyPage() {
  return (
    <AppShell>
      {({ profile }) => <MyPageContent profile={profile} />}
    </AppShell>
  );
}

function MyPageContent({ profile }: { profile: Profile }) {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);

  useEffect(() => {
    async function load() {
      const [postRows, attendanceRows, ledgerRows] = await Promise.all([
        supabase.from("posts").select("*").eq("author_id", profile.id).order("created_at", { ascending: false }),
        supabase.from("attendance").select("*, meetings(*)").eq("profile_id", profile.id).order("created_at", { ascending: false }),
        supabase.from("ledger_entries").select("*").eq("profile_id", profile.id).order("created_at", { ascending: false }),
      ]);
      setPosts((postRows.data ?? []) as Post[]);
      setAttendance((attendanceRows.data ?? []) as Attendance[]);
      setLedger((ledgerRows.data ?? []) as LedgerEntry[]);
    }

    load();
  }, [profile.id]);

  if (!posts) return <Loading />;

  return (
    <>
      <PageHeader title="마이페이지" description="내 프로필과 출석, 정산, 제출 글을 확인합니다." />
      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        <section className="rounded-lg border border-stone-200 bg-white p-5">
          <h2 className="text-lg font-semibold">내 프로필</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <Info label="이름" value={profile.display_name} />
            <Info label="이메일" value={profile.email ?? "-"} />
            <Info label="연락처" value={profile.phone ?? "-"} />
            <Info label="역할" value={profile.role === "admin" ? "운영자" : "회원"} />
          </dl>
          {profile.bio ? <p className="mt-4 rounded-md bg-stone-50 p-3 text-sm leading-6 text-stone-600">{profile.bio}</p> : null}
        </section>
        <div className="space-y-6">
          <section className="rounded-lg border border-stone-200 bg-white p-5">
            <h2 className="text-lg font-semibold">내 출석 현황</h2>
            <div className="mt-4 space-y-2">
              {attendance.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-md border border-stone-200 p-3 text-sm">
                  <span>{item.meetings?.title ?? "모임"} · {formatDate(item.meetings?.meeting_date)}</span>
                  <span className="font-medium">{item.status}</span>
                </div>
              ))}
              {!attendance.length ? <Empty /> : null}
            </div>
          </section>
          <section className="rounded-lg border border-stone-200 bg-white p-5">
            <h2 className="text-lg font-semibold">내 정산 현황</h2>
            <div className="mt-4 space-y-2">
              {ledger.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-md border border-stone-200 p-3 text-sm">
                  <span>{item.type} · {item.amount.toLocaleString()}원</span>
                  <span className="font-medium">{item.status}</span>
                </div>
              ))}
              {!ledger.length ? <Empty /> : null}
            </div>
          </section>
          <section className="rounded-lg border border-stone-200 bg-white p-5">
            <h2 className="text-lg font-semibold">내가 올린 글</h2>
            <div className="mt-4 space-y-2">
              {posts.map((post) => (
                <Link key={post.id} href={`/posts/${post.id}`} className="block rounded-md border border-stone-200 p-3 text-sm hover:bg-stone-50">
                  {post.title} <span className="text-stone-400">· {formatDate(post.created_at)}</span>
                </Link>
              ))}
              {!posts.length ? <Empty /> : null}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[80px_1fr] gap-3">
      <dt className="text-stone-500">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function Empty() {
  return <div className="rounded-md bg-stone-50 p-3 text-sm text-stone-500">아직 기록이 없습니다.</div>;
}
