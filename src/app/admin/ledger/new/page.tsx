"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Notice } from "@/components/Notice";
import { getErrorMessage, ledgerStatuses, ledgerTypes } from "@/lib/constants";
import { supabase } from "@/lib/supabase";
import type { GroupMember, LedgerStatus, LedgerType } from "@/lib/types";

export default function NewLedgerPage() {
  return (
    <AppShell requireAdmin>
      {({ defaultGroupId }) => <NewLedger defaultGroupId={defaultGroupId} />}
    </AppShell>
  );
}

function NewLedger({ defaultGroupId }: { defaultGroupId: string | null }) {
  const router = useRouter();
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [profileId, setProfileId] = useState("");
  const [type, setType] = useState<LedgerType>("월 회비");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<LedgerStatus>("미납");
  const [dueDate, setDueDate] = useState("");
  const [reason, setReason] = useState("");
  const [memo, setMemo] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!defaultGroupId) return;
      const { data } = await supabase.from("group_members").select("*, profiles(*)").eq("group_id", defaultGroupId).eq("status", "active");
      const rows = (data ?? []) as GroupMember[];
      setMembers(rows);
      setProfileId(rows[0]?.profile_id ?? "");
    }
    load();
  }, [defaultGroupId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!defaultGroupId) return setError("소속 모임을 찾을 수 없습니다.");
    const { error: insertError } = await supabase.from("ledger_entries").insert({
      group_id: defaultGroupId,
      profile_id: profileId,
      type,
      amount: Number(amount),
      status,
      due_date: dueDate || null,
      reason,
      memo,
    });
    if (insertError) return setError(getErrorMessage(insertError));
    router.replace("/admin/ledger");
  }

  return (
    <>
      <PageHeader title="정산 기록 추가" />
      <form onSubmit={submit} className="space-y-4 rounded-lg border border-stone-200 bg-white p-5">
        {error ? <Notice tone="danger">{error}</Notice> : null}
        <label className="block text-sm"><span className="mb-2 block font-medium">회원</span><select value={profileId} onChange={(e) => setProfileId(e.target.value)} className="w-full rounded-md border border-stone-300 px-3 py-2" required>{members.map((member) => <option key={member.id} value={member.profile_id}>{member.profiles?.display_name}</option>)}</select></label>
        <label className="block text-sm"><span className="mb-2 block font-medium">유형</span><select value={type} onChange={(e) => setType(e.target.value as LedgerType)} className="w-full rounded-md border border-stone-300 px-3 py-2">{ledgerTypes.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="block text-sm"><span className="mb-2 block font-medium">금액</span><input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full rounded-md border border-stone-300 px-3 py-2" required /></label>
        <label className="block text-sm"><span className="mb-2 block font-medium">상태</span><select value={status} onChange={(e) => setStatus(e.target.value as LedgerStatus)} className="w-full rounded-md border border-stone-300 px-3 py-2">{ledgerStatuses.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="block text-sm"><span className="mb-2 block font-medium">납부 기한</span><input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full rounded-md border border-stone-300 px-3 py-2" /></label>
        <label className="block text-sm"><span className="mb-2 block font-medium">사유</span><input value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-md border border-stone-300 px-3 py-2" /></label>
        <label className="block text-sm"><span className="mb-2 block font-medium">메모</span><textarea value={memo} onChange={(e) => setMemo(e.target.value)} rows={4} className="w-full rounded-md border border-stone-300 px-3 py-2" /></label>
        <button className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white">저장</button>
      </form>
    </>
  );
}
