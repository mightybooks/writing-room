"use client";

import { FormEvent, useEffect, useState } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Loading } from "@/components/Loading";
import { Notice } from "@/components/Notice";
import { getErrorMessage } from "@/lib/constants";
import { supabase } from "@/lib/supabase";
import type { Group } from "@/lib/types";

export default function AdminSettingsPage() {
  return (
    <AppShell requireAdmin>
      {({ defaultGroupId }) => <AdminSettings defaultGroupId={defaultGroupId} />}
    </AppShell>
  );
}

function AdminSettings({ defaultGroupId }: { defaultGroupId: string | null }) {
  const [group, setGroup] = useState<Group | null>(null);
  const [bankName, setBankName] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [bankHolder, setBankHolder] = useState("");
  const [paymentNote, setPaymentNote] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!defaultGroupId) return;
      const { data } = await supabase.from("groups").select("*").eq("id", defaultGroupId).single();
      const nextGroup = data as Group | null;
      setGroup(nextGroup);
      setBankName(nextGroup?.bank_name ?? "");
      setBankAccount(nextGroup?.bank_account ?? "");
      setBankHolder(nextGroup?.bank_holder ?? "");
      setPaymentNote(nextGroup?.payment_note ?? "");
    }

    load();
  }, [defaultGroupId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!group) return;
    const { error } = await supabase
      .from("groups")
      .update({
        bank_name: bankName,
        bank_account: bankAccount,
        bank_holder: bankHolder,
        payment_note: paymentNote,
      })
      .eq("id", group.id);
    setMessage(error ? getErrorMessage(error) : "회비 납부 계좌 정보를 저장했습니다.");
  }

  if (!defaultGroupId) return <Notice>소속 모임을 찾을 수 없습니다.</Notice>;
  if (!group) return <Loading />;

  return (
    <>
      <PageHeader title="운영 설정" description="마이페이지에 표시할 회비 납부 안내를 관리합니다." />
      <form onSubmit={submit} className="space-y-4 rounded-lg border border-stone-200 bg-white p-6">
        {message ? <Notice>{message}</Notice> : null}
        <label className="block text-base">
          <span className="mb-2 block font-medium text-stone-800">은행</span>
          <input value={bankName} onChange={(event) => setBankName(event.target.value)} className="w-full rounded-md border border-stone-300 px-3 py-3" />
        </label>
        <label className="block text-base">
          <span className="mb-2 block font-medium text-stone-800">계좌번호</span>
          <input value={bankAccount} onChange={(event) => setBankAccount(event.target.value)} className="w-full rounded-md border border-stone-300 px-3 py-3" />
        </label>
        <label className="block text-base">
          <span className="mb-2 block font-medium text-stone-800">예금주</span>
          <input value={bankHolder} onChange={(event) => setBankHolder(event.target.value)} className="w-full rounded-md border border-stone-300 px-3 py-3" />
        </label>
        <label className="block text-base">
          <span className="mb-2 block font-medium text-stone-800">입금 메모</span>
          <textarea value={paymentNote} onChange={(event) => setPaymentNote(event.target.value)} rows={4} className="w-full rounded-md border border-stone-300 px-3 py-3 leading-7" />
        </label>
        <button className="min-h-10 rounded-md bg-stone-900 px-5 py-2.5 text-base font-medium text-white hover:bg-stone-700">
          저장
        </button>
      </form>
    </>
  );
}
