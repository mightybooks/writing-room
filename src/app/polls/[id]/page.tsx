"use client";

import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Loading } from "@/components/Loading";
import { Notice } from "@/components/Notice";
import { formatDate, voteStatuses } from "@/lib/constants";
import { supabase } from "@/lib/supabase";
import type { Poll, PollOption, Profile, VoteStatus } from "@/lib/types";

export default function PollDetailPage() {
  return (
    <AppShell>
      {({ profile }) => <PollDetail profile={profile} />}
    </AppShell>
  );
}

function PollDetail({ profile }: { profile: Profile }) {
  const params = useParams<{ id: string }>();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [options, setOptions] = useState<PollOption[] | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    const [pollRow, optionRows] = await Promise.all([
      supabase.from("polls").select("*").eq("id", params.id).single(),
      supabase.from("poll_options").select("*, poll_votes(*)").eq("poll_id", params.id).order("created_at", { ascending: true }),
    ]);
    setPoll(pollRow.data as Poll | null);
    setOptions((optionRows.data ?? []) as PollOption[]);
  }

  useEffect(() => {
    load();
  }, [params.id]);

  const totals = useMemo(() => {
    const map = new Map<string, Record<VoteStatus, number>>();
    for (const option of options ?? []) {
      map.set(option.id, { 가능: 0, 어려움: 0, 애매함: 0 });
      for (const vote of option.poll_votes ?? []) {
        map.get(option.id)![vote.vote_status] += 1;
      }
    }
    return map;
  }, [options]);

  async function vote(optionId: string, status: VoteStatus) {
    const existing = options?.find((option) => option.id === optionId)?.poll_votes?.find((item) => item.profile_id === profile.id);
    const request = existing
      ? supabase.from("poll_votes").update({ vote_status: status }).eq("id", existing.id)
      : supabase.from("poll_votes").insert({ poll_option_id: optionId, profile_id: profile.id, vote_status: status });
    const { error } = await request;
    setMessage(error ? error.message : "투표가 저장되었습니다.");
    await load();
  }

  if (!poll || !options) return <Loading />;

  return (
    <>
      <PageHeader title={poll.title} description={`${poll.status === "open" ? "진행 중" : "종료됨"} · ${formatDate(poll.created_at)}`} />
      {poll.description ? <p className="mb-5 rounded-lg border border-stone-200 bg-white p-4 text-sm leading-6 text-stone-600">{poll.description}</p> : null}
      {message ? <div className="mb-4"><Notice>{message}</Notice></div> : null}
      <div className="space-y-4">
        {options.map((option) => {
          const mine = option.poll_votes?.find((item) => item.profile_id === profile.id)?.vote_status;
          const optionTotals = totals.get(option.id)!;
          return (
            <section key={option.id} className="rounded-lg border border-stone-200 bg-white p-5">
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-lg font-semibold">{option.label}</h2>
                  <p className="mt-1 text-sm text-stone-500">
                    {formatDate(option.starts_at)} {option.ends_at ? `- ${formatDate(option.ends_at)}` : ""}
                  </p>
                </div>
                <div className="text-sm text-stone-500">내 응답: {mine ?? "미응답"}</div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {voteStatuses.map((status) => (
                  <button
                    key={status}
                    onClick={() => vote(option.id, status)}
                    disabled={poll.status !== "open"}
                    className={`rounded-md border px-3 py-2 text-sm ${
                      mine === status ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300 hover:bg-stone-50"
                    } disabled:opacity-50`}
                  >
                    {status}
                  </button>
                ))}
              </div>
              <div className="mt-4 grid gap-2 text-sm text-stone-600 sm:grid-cols-3">
                {voteStatuses.map((status) => <div key={status} className="rounded-md bg-stone-50 p-3">{status}: {optionTotals[status]}명</div>)}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
