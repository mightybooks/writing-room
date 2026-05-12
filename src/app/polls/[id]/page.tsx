"use client";

import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Loading } from "@/components/Loading";
import { Notice } from "@/components/Notice";
import { formatDate, getErrorMessage, pollStatusLabels, voteStatuses } from "@/lib/constants";
import { supabase } from "@/lib/supabase";
import type { Poll, PollOption, PollStatus, Profile, VoteStatus } from "@/lib/types";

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
  const [notice, setNotice] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    const [pollRow, optionRows] = await Promise.all([
      supabase.from("polls").select("*").eq("id", params.id).single(),
      supabase
        .from("poll_options")
        .select("*, poll_votes(*)")
        .eq("poll_id", params.id)
        .order("created_at", { ascending: true }),
    ]);
    const nextPoll = pollRow.data as Poll | null;
    setPoll(nextPoll);
    setNotice(nextPoll?.notice ?? "");
    setOptions((optionRows.data ?? []) as PollOption[]);
  }

  useEffect(() => {
    load();
  }, [params.id]);

  const totals = useMemo(() => {
    const map = new Map<string, Record<VoteStatus, number> & { total: number }>();
    for (const option of options ?? []) {
      map.set(option.id, { 가능: 0, 어려움: 0, 애매함: 0, total: 0 });
      for (const vote of option.poll_votes ?? []) {
        const item = map.get(option.id)!;
        item[vote.vote_status] += 1;
        item.total += 1;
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
    setMessage(error ? getErrorMessage(error) : "투표가 저장되었습니다.");
    await load();
  }

  async function updatePoll(payload: Partial<Poll>, successMessage: string) {
    if (!poll) return;
    const { error } = await supabase.from("polls").update(payload).eq("id", poll.id);
    setMessage(error ? getErrorMessage(error) : successMessage);
    await load();
  }

  function decide(optionId: string) {
    updatePoll(
      {
        decided_option_id: optionId,
        status: "decided",
        decided_at: new Date().toISOString(),
      },
      "최종 선택지를 결정했습니다.",
    );
  }

  function setStatus(status: PollStatus, successMessage: string) {
    updatePoll(
      {
        status,
        ...(status === "notified" ? { notified_at: new Date().toISOString() } : {}),
      },
      successMessage,
    );
  }

  if (!poll || !options) return <Loading />;

  const isAdmin = profile.role === "admin";
  const decidedOption = options.find((option) => option.id === poll.decided_option_id);

  return (
    <>
      <PageHeader
        title={poll.title}
        description={`${pollStatusLabels[poll.status]} · ${formatDate(poll.created_at)}`}
        action={<StatusBadge status={poll.status} />}
      />

      {poll.notice ? (
        <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-5 text-base leading-7 text-amber-950">
          <div className="mb-2 font-semibold">공지</div>
          <div className="whitespace-pre-wrap">{poll.notice}</div>
        </div>
      ) : null}

      {poll.description ? (
        <p className="mb-5 rounded-lg border border-stone-200 bg-white p-5 text-base leading-7 text-stone-800">{poll.description}</p>
      ) : null}

      {decidedOption ? (
        <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 p-5 text-base text-emerald-950">
          최종 결정: <strong>{decidedOption.label}</strong>
          {poll.decided_at ? <span className="ml-2 text-emerald-800">({formatDate(poll.decided_at)})</span> : null}
        </div>
      ) : null}

      {message ? (
        <div className="mb-5">
          <Notice>{message}</Notice>
        </div>
      ) : null}

      {isAdmin ? (
        <section className="mb-6 rounded-lg border border-stone-200 bg-white p-5">
          <h2 className="text-xl font-semibold">운영자 관리</h2>
          <label className="mt-4 block text-base">
            <span className="mb-2 block font-medium text-stone-800">공지문</span>
            <textarea
              value={notice}
              onChange={(event) => setNotice(event.target.value)}
              rows={4}
              className="w-full rounded-md border border-stone-300 px-3 py-3 text-base leading-7"
              placeholder="결정된 일정이나 안내할 내용을 적어 주세요."
            />
          </label>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={() => updatePoll({ notice }, "공지문을 저장했습니다.")}
              className="min-h-10 rounded-md border border-stone-300 px-4 py-2.5 text-base hover:bg-stone-100"
            >
              공지문 저장
            </button>
            <button
              onClick={() => setStatus("notified", "공지 완료로 처리했습니다.")}
              className="min-h-10 rounded-md bg-stone-900 px-4 py-2.5 text-base font-medium text-white hover:bg-stone-700"
            >
              공지 완료 처리
            </button>
            <button
              onClick={() => setStatus("closed", "투표를 종료했습니다.")}
              className="min-h-10 rounded-md border border-stone-300 px-4 py-2.5 text-base hover:bg-stone-100"
            >
              투표 종료
            </button>
          </div>
        </section>
      ) : null}

      <div className="space-y-5">
        {options.map((option) => {
          const mine = option.poll_votes?.find((item) => item.profile_id === profile.id)?.vote_status;
          const optionTotals = totals.get(option.id)!;
          const isDecided = option.id === poll.decided_option_id;
          return (
            <section
              key={option.id}
              className={`rounded-lg border bg-white p-5 ${
                isDecided ? "border-emerald-300 ring-2 ring-emerald-100" : "border-stone-200"
              }`}
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-semibold">{option.label}</h2>
                    {isDecided ? <span className="rounded bg-emerald-100 px-2 py-1 text-sm font-medium text-emerald-800">결정된 선택지</span> : null}
                  </div>
                  <p className="mt-2 text-base text-stone-700">
                    {formatDate(option.starts_at)} {option.ends_at ? `- ${formatDate(option.ends_at)}` : ""}
                  </p>
                </div>
                <div className="text-base font-medium text-stone-800">내 응답: {mine ?? "미응답"}</div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {voteStatuses.map((status) => (
                  <button
                    key={status}
                    onClick={() => vote(option.id, status)}
                    disabled={poll.status !== "open"}
                    className={`min-h-10 rounded-md border px-4 py-2.5 text-base ${
                      mine === status ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300 hover:bg-stone-50"
                    } disabled:opacity-60`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <div className="mt-4 grid gap-2 text-base text-stone-800 sm:grid-cols-4">
                <div className="rounded-md bg-stone-100 p-3 font-semibold">전체: {optionTotals.total}명</div>
                {voteStatuses.map((status) => (
                  <div key={status} className="rounded-md bg-stone-50 p-3">
                    {status}: {optionTotals[status]}명
                  </div>
                ))}
              </div>

              {isAdmin ? (
                <button
                  onClick={() => decide(option.id)}
                  className="mt-4 min-h-10 rounded-md border border-stone-300 px-4 py-2.5 text-base hover:bg-stone-100"
                >
                  이 선택지로 결정
                </button>
              ) : null}
            </section>
          );
        })}
      </div>
    </>
  );
}

function StatusBadge({ status }: { status: PollStatus }) {
  const className =
    status === "open"
      ? "bg-emerald-100 text-emerald-800"
      : status === "decided"
        ? "bg-amber-100 text-amber-800"
        : status === "notified"
          ? "bg-sky-100 text-sky-800"
          : "bg-stone-200 text-stone-800";

  return <span className={`rounded-md px-3 py-2 text-base font-medium ${className}`}>{pollStatusLabels[status]}</span>;
}
